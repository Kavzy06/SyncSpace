package com.syncspace.backend.task;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {
    private final TaskRepository taskRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public TaskController(TaskRepository taskRepository,
                          SimpMessagingTemplate messagingTemplate) {
        this.taskRepository = taskRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @GetMapping
    public List<Task> getTasksByProject(@RequestParam String projectId) {
        return taskRepository.findByProjectId(projectId);
    }

    @GetMapping("/{id}")
    public Task getTaskById(@PathVariable Long id) {
        return taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Task not found"));
    }

    @PostMapping
    public Task createTask(@RequestBody Task task) {
        task.setId(null);
        Task savedTask = taskRepository.save(task);
        broadcast(new TaskEvent("TASK_CREATED", savedTask.getProjectId(),
            savedTask.getId(), savedTask));
        return savedTask;
    }

    @PutMapping("/{id}")
    public Task updateTask(@PathVariable Long id, @RequestBody Task updatedTask) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Task not found"));

        task.setTitle(updatedTask.getTitle());
        task.setDescription(updatedTask.getDescription());
        task.setStatus(updatedTask.getStatus());
        task.setPriority(updatedTask.getPriority());
        task.setAssignee(updatedTask.getAssignee());
        task.setDueDate(updatedTask.getDueDate());

        Task savedTask = taskRepository.save(task);
        broadcast(new TaskEvent("TASK_UPDATED", savedTask.getProjectId(),
            savedTask.getId(), savedTask));
        return savedTask;
    }

    @DeleteMapping("/{id}")
    public void deleteTask(@PathVariable Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Task not found"));

        String projectId = task.getProjectId();
        taskRepository.delete(task);
        broadcast(new TaskEvent("TASK_DELETED", projectId, id, null));
    }

    private void broadcast(TaskEvent event) {
        if (event.projectId() == null || event.projectId().isBlank()) return;
        messagingTemplate.convertAndSend(
            "/topic/workspaces/" + event.projectId(), event);
    }
}
