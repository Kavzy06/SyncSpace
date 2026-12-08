package com.syncspace.backend.presence;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class PresenceService {

    private final SimpMessagingTemplate messagingTemplate;

    // projectId -> (websocket sessionId -> member)
    private final ConcurrentMap<String, ConcurrentMap<String, PresenceEvent.PresenceMember>> membersByProject =
        new ConcurrentHashMap<>();

    // websocket sessionId -> projectId, used for disconnect cleanup
    private final ConcurrentMap<String, String> projectBySession = new ConcurrentHashMap<>();

    public PresenceService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void join(String sessionId, String projectId, String displayName) {
        if (sessionId == null || projectId == null || projectId.isBlank()) return;

        leave(sessionId);

        String safeName = (displayName == null || displayName.isBlank())
            ? "Guest"
            : displayName.trim();

        String initials = safeName.substring(0, 1).toUpperCase();

        membersByProject
            .computeIfAbsent(projectId, key -> new ConcurrentHashMap<>())
            .put(sessionId, new PresenceEvent.PresenceMember(sessionId, safeName, initials));

        projectBySession.put(sessionId, projectId);
        broadcast(projectId);
    }

    public void leave(String sessionId) {
        if (sessionId == null) return;

        String projectId = projectBySession.remove(sessionId);
        if (projectId == null) return;

        ConcurrentMap<String, PresenceEvent.PresenceMember> members = membersByProject.get(projectId);
        if (members != null) {
            members.remove(sessionId);
            if (members.isEmpty()) {
                membersByProject.remove(projectId, members);
            }
        }
        broadcast(projectId);
    }

    private void broadcast(String projectId) {
        ConcurrentMap<String, PresenceEvent.PresenceMember> current = membersByProject.get(projectId);
        List<PresenceEvent.PresenceMember> snapshot = current == null
            ? List.of()
            : new ArrayList<>(current.values());

        messagingTemplate.convertAndSend(
            "/topic/workspaces/" + projectId + "/presence",
            new PresenceEvent("PRESENCE_UPDATED", projectId, snapshot)
        );
    }
}
