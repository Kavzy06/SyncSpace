package com.syncspace.backend.task;

public record TaskEvent(
    String eventType,
    String projectId,
    Long taskId,
    Task task
) {}
