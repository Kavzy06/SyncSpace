package com.syncspace.backend.presence;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Controller
public class PresenceController {

    private final PresenceService presenceService;

    public PresenceController(PresenceService presenceService) {
        this.presenceService = presenceService;
    }

    @MessageMapping("/presence.join")
    public void join(PresenceJoinRequest request,
                     SimpMessageHeaderAccessor headerAccessor) {
        if (request == null || request.projectId() == null
                || request.projectId().isBlank()) {
            return;
        }

        String sessionId = headerAccessor.getSessionId();
        presenceService.join(
            request.projectId(),
            sessionId,
            request.displayName()
        );
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        presenceService.leave(event.getSessionId());
    }

    public record PresenceJoinRequest(
        String projectId,
        String displayName
    ) {}
}
