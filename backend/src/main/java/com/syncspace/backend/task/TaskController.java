
package com.syncspace.backend.task;

import com.syncspace.backend.notification.NotificationService;
import com.syncspace.backend.user.UserRepository;
import com.syncspace.backend.workspace.WorkspaceService;

import java.security.Principal;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    private final TaskRepository taskRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final WorkspaceService workspaceService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public TaskController(
            TaskRepository taskRepository,
            SimpMessagingTemplate messagingTemplate,
            WorkspaceService workspaceService,
            NotificationService notificationService,
            UserRepository userRepository) {

        this.taskRepository = taskRepository;
        this.messagingTemplate = messagingTemplate;
        this.workspaceService = workspaceService;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<Task> getTasksByProject(
            @RequestParam String projectId,
            Principal principal) {

        workspaceService.requireMember(
            projectId, principal.getName()
        );

        return taskRepository.findByProjectId(projectId);
    }

    @GetMapping("/{id}")
    public Task getTaskById(
            @PathVariable Long id,
            Principal principal) {

        Task task = findTask(id);

        workspaceService.requireMember(
            task.getProjectId(), principal.getName()
        );

        return task;
    }

    @PostMapping
    public Task createTask(
            @RequestBody Task task,
            Principal principal) {

        if (task.getProjectId() == null ||
                task.getProjectId().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Project ID is required"
            );
        }

        workspaceService.requireMember(
            task.getProjectId(), principal.getName()
        );

        task.setId(null);

        Task savedTask = taskRepository.save(task);

        broadcast(new TaskEvent(
            "TASK_CREATED",
            savedTask.getProjectId(),
            savedTask.getId(),
            savedTask
        ));

        notifyAssignee(savedTask, principal);

        return savedTask;
    }

    @PutMapping("/{id}")
    public Task updateTask(
            @PathVariable Long id,
            @RequestBody Task updatedTask,
            Principal principal) {

        Task task = findTask(id);

        workspaceService.requireMember(
            task.getProjectId(), principal.getName()
        );

        String previousAssignee = task.getAssignee();

        task.setTitle(updatedTask.getTitle());
        task.setDescription(updatedTask.getDescription());
        task.setStatus(updatedTask.getStatus());
        task.setPriority(updatedTask.getPriority());
        task.setAssignee(updatedTask.getAssignee());
        task.setDueDate(updatedTask.getDueDate());

        // Keep the original projectId.
        // Never allow a task to be moved to another workspace
        // by changing its projectId in the request.

        Task savedTask = taskRepository.save(task);

        broadcast(new TaskEvent(
            "TASK_UPDATED",
            savedTask.getProjectId(),
            savedTask.getId(),
            savedTask
        ));

        // Notify only when the task is newly assigned, not on every edit.
        if (!Objects.equals(previousAssignee, savedTask.getAssignee())) {
            notifyAssignee(savedTask, principal);
        }

        return savedTask;
    }

    @DeleteMapping("/{id}")
    public void deleteTask(
            @PathVariable Long id,
            Principal principal) {

        Task task = findTask(id);

        workspaceService.requireMember(
            task.getProjectId(), principal.getName()
        );

        String projectId = task.getProjectId();

        taskRepository.delete(task);

        broadcast(new TaskEvent(
            "TASK_DELETED",
            projectId,
            id,
            null
        ));
    }

    // Tells the assignee privately. Skipped when there is no assignee, when the
    // assignee is a legacy label rather than an account ID, or when you assign
    // the task to yourself.
    private void notifyAssignee(Task task, Principal principal) {
        String assignee = task.getAssignee();
        if (assignee == null || assignee.isBlank()) return;

        String actorId = userRepository.findByEmail(principal.getName())
            .map(user -> String.valueOf(user.getId()))
            .orElse("");
        if (assignee.equals(actorId)) return;

        notificationService.notifyUserId(
            assignee,
            "TASK_ASSIGNED",
            "You were assigned the task: " + task.getTitle(),
            task.getProjectId(),
            task.getId()
        );
    }

    private Task findTask(Long id) {
        return taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Task not found"
            ));
    }

    private void broadcast(TaskEvent event) {
        if (event.projectId() == null ||
                event.projectId().isBlank()) {
            return;
        }

        messagingTemplate.convertAndSend(
            "/topic/workspaces/" + event.projectId(),
            event
        );
    }
}
