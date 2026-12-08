package com.syncspace.backend.presence;

import com.syncspace.backend.presence.PresenceEvent.PresenceMember;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Service
public class PresenceService {

    private final SimpMessagingTemplate messagingTemplate;

    // projectId -> (STOMP sessionId -> member)
    private final ConcurrentMap<String, ConcurrentMap<String, PresenceMember>>
        membersByProject = new ConcurrentHashMap<>();

    // STOMP sessionId -> projectId
    private final ConcurrentMap<String, String> projectBySession =
        new ConcurrentHashMap<>();

    public PresenceService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void join(String projectId, String sessionId, String displayName) {
        if (isBlank(projectId) || isBlank(sessionId)) return;

        String safeName = isBlank(displayName) ? "Guest" : displayName.trim();

        // If this same STOMP session changes workspace, remove its old presence.
        String previousProject = projectBySession.put(sessionId, projectId);
        if (previousProject != null && !previousProject.equals(projectId)) {
            removeFromProject(previousProject, sessionId);
        }

        ConcurrentMap<String, PresenceMember> projectMembers =
            membersByProject.computeIfAbsent(
                projectId, ignored -> new ConcurrentHashMap<>());

        projectMembers.put(
            sessionId,
            new PresenceMember(sessionId, safeName, initialsFor(safeName))
        );

        broadcast(projectId);
    }

    public void leave(String sessionId) {
        if (isBlank(sessionId)) return;

        String projectId = projectBySession.remove(sessionId);
        if (projectId != null) {
            removeFromProject(projectId, sessionId);
        }
    }

    private void removeFromProject(String projectId, String sessionId) {
        ConcurrentMap<String, PresenceMember> projectMembers =
            membersByProject.get(projectId);

        if (projectMembers == null) return;

        projectMembers.remove(sessionId);

        if (projectMembers.isEmpty()) {
            membersByProject.remove(projectId, projectMembers);
        }

        broadcast(projectId);
    }

    private void broadcast(String projectId) {
        ConcurrentMap<String, PresenceMember> projectMembers =
            membersByProject.get(projectId);

        List<PresenceMember> members = projectMembers == null
            ? List.of()
            : List.copyOf(projectMembers.values());

        PresenceEvent event =
            new PresenceEvent("PRESENCE_UPDATED", projectId, members);

        messagingTemplate.convertAndSend(
            "/topic/workspaces/" + projectId + "/presence",
            event
        );
    }

    private String initialsFor(String name) {
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1) {
            return parts[0].substring(0, 1).toUpperCase();
        }

        return (parts[0].substring(0, 1)
            + parts[parts.length - 1].substring(0, 1)).toUpperCase();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
