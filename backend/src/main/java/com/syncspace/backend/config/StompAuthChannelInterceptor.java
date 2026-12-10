
package com.syncspace.backend.config;

import com.syncspace.backend.auth.JwtService;
import com.syncspace.backend.workspace.WorkspaceService;

import java.util.List;
import java.util.Set;

import org.springframework.context.annotation.Lazy;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
public class StompAuthChannelInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final WorkspaceService workspaceService;

    private static final String WORKSPACE_TOPIC = "/topic/workspaces/";
    private static final Set<String> ALLOWED_TOPICS =
        Set.of("", "comments", "activities", "presence");

    public StompAuthChannelInterceptor(
            JwtService jwtService,
            @Lazy WorkspaceService workspaceService) {
        this.jwtService = jwtService;
        this.workspaceService = workspaceService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {

        StompHeaderAccessor accessor =
            MessageHeaderAccessor.getAccessor(
                message, StompHeaderAccessor.class
            );

        if (accessor == null) {
            throw new MessageDeliveryException("Invalid STOMP message");
        }

        StompCommand command = accessor.getCommand();

        if (StompCommand.CONNECT.equals(command)) {
            String authHeader =
                accessor.getFirstNativeHeader("Authorization");

            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new MessageDeliveryException(
                    "Missing or invalid Authorization header"
                );
            }

            try {
                String token = authHeader.substring(7);
                String email = jwtService.extractEmail(token);

                if (!jwtService.isTokenValid(token, email)) {
                    throw new MessageDeliveryException("Invalid JWT token");
                }

                Authentication authentication =
                    new UsernamePasswordAuthenticationToken(
                        email, null, List.of()
                    );

                accessor.setUser(authentication);

            } catch (MessageDeliveryException exception) {
                throw exception;
            } catch (Exception exception) {
                throw new MessageDeliveryException(
                    "JWT authentication failed"
                );
            }
        }

        else if (StompCommand.SUBSCRIBE.equals(command)) {
            if (accessor.getUser() == null) {
                throw new MessageDeliveryException(
                    "Unauthenticated subscription"
                );
            }

            authorizeSubscription(
                accessor.getDestination(),
                accessor.getUser().getName()
            );
        }

        else if (StompCommand.SEND.equals(command)) {
            if (accessor.getUser() == null) {
                throw new MessageDeliveryException(
                    "Unauthenticated message"
                );
            }

            // Clients may only send presence join messages.
            // Workspace membership is checked in PresenceController.
            if (!"/app/presence.join".equals(accessor.getDestination())) {
                throw new MessageDeliveryException(
                    "Client message destination not allowed"
                );
            }
        }

        return message;
    }

    private void authorizeSubscription(
            String destination, String email) {

        // Private per-user notification queue. Spring resolves this to
        // the authenticated user's /queue/notifications destination.
        if ("/user/queue/notifications".equals(destination)) {
            return;
        }

        if (destination == null ||
                !destination.startsWith(WORKSPACE_TOPIC)) {
            throw new MessageDeliveryException(
                "Subscription destination not allowed"
            );
        }

        String remainder =
            destination.substring(WORKSPACE_TOPIC.length());

        String[] parts = remainder.split("/", 2);
        String workspaceId = parts[0];
        String topic = parts.length > 1 ? parts[1] : "";

        if (workspaceId.isBlank() || !ALLOWED_TOPICS.contains(topic)) {
            throw new MessageDeliveryException(
                "Invalid workspace subscription"
            );
        }

        try {
            workspaceService.requireMember(workspaceId, email);
        } catch (Exception exception) {
            throw new MessageDeliveryException(
                "You are not a member of this workspace"
            );
        }
    }
}
