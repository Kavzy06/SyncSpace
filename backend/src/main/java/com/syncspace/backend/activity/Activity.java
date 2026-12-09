
package com.syncspace.backend.activity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "activities")
public class Activity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String projectId;

    private Long taskId;

    @Column(nullable = false)
    private String action;

    @Column(nullable = false)
    private String description;

    private String author;

    private LocalDateTime createdAt;

    public Activity() {}

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getProjectId() { return projectId; }
    public Long getTaskId() { return taskId; }
    public String getAction() { return action; }
    public String getDescription() { return description; }
    public String getAuthor() { return author; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }
    public void setAction(String action) { this.action = action; }
    public void setDescription(String description) { this.description = description; }
    public void setAuthor(String author) { this.author = author; }
}
