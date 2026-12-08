package com.syncspace.backend.presence;

import java.util.List;

public record PresenceEvent(
    String eventType,
    String projectId,
    List<PresenceMember> members
) {
    public record PresenceMember(
        String sessionId,
        String displayName,
        String initials
    ) {}
}
