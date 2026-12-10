
package com.syncspace.backend.presence;

import com.syncspace.backend.user.User;
import com.syncspace.backend.user.UserRepository;
import com.syncspace.backend.workspace.WorkspaceService;

import java.security.Principal;

import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Controller
public class PresenceController {

    private final PresenceService presenceService;
    private final WorkspaceService workspaceService;
    private final UserRepository userRepository;

    public PresenceController(
            PresenceService presenceService,
            WorkspaceService workspaceService,
            UserRepository userRepository) {
        this.presenceService = presenceService;
        this.workspaceService = workspaceService;
        this.userRepository = userRepository;
    }

    @MessageMapping("/presence.join")
    public void join(
            PresenceJoinRequest request,
            SimpMessageHeaderAccessor headerAccessor,
            Principal principal) {

        if (request == null || request.projectId() == null
                || request.projectId().isBlank()) {
            return;
        }

        if (principal == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Authentication required"
            );
        }

        workspaceService.requireMember(
            request.projectId(), principal.getName()
        );

        User user = userRepository.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "User not found"
            ));

        String sessionId = headerAccessor.getSessionId();

        presenceService.join(
            request.projectId(),
            sessionId,
            user.getName()
        );
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        presenceService.leave(event.getSessionId());
    }

    // displayName retained for frontend compatibility.
    // The backend deliberately ignores the supplied value.
    public record PresenceJoinRequest(
        String projectId,
        String displayName
    ) {}
}
