
package com.syncspace.backend.activity;

import com.syncspace.backend.task.Task;
import com.syncspace.backend.task.TaskRepository;
import com.syncspace.backend.user.User;
import com.syncspace.backend.user.UserRepository;
import com.syncspace.backend.workspace.WorkspaceService;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = "http://localhost:5173")
public class ActivityController {

    private final ActivityRepository activityRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final WorkspaceService workspaceService;
    private final SimpMessagingTemplate messagingTemplate;

    public ActivityController(
            ActivityRepository activityRepository,
            TaskRepository taskRepository,
            UserRepository userRepository,
            WorkspaceService workspaceService,
            SimpMessagingTemplate messagingTemplate) {

        this.activityRepository = activityRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.workspaceService = workspaceService;
        this.messagingTemplate = messagingTemplate;
    }

    @GetMapping
    public List<Activity> getActivities(
            @RequestParam String projectId,
            Principal principal) {

        workspaceService.requireMember(
            projectId, principal.getName()
        );

        return activityRepository
            .findByProjectIdOrderByCreatedAtDesc(projectId);
    }

    @PostMapping
    public Activity createActivity(
            @RequestBody CreateActivityRequest request,
            Principal principal) {

        if (request == null || request.projectId() == null
                || request.projectId().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Project ID is required"
            );
        }

        if (request.action() == null || request.action().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Action is required"
            );
        }

        workspaceService.requireMember(
            request.projectId(), principal.getName()
        );

        if (request.taskId() != null) {
            Task task = taskRepository.findById(request.taskId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Task not found"
                ));

            if (!request.projectId().equals(task.getProjectId())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Task does not belong to this workspace"
                );
            }
        }

        User author = userRepository.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "User not found"
            ));

        Activity activity = new Activity();

        activity.setProjectId(request.projectId());
        activity.setTaskId(request.taskId());
        activity.setAction(request.action());
        activity.setDescription(request.description());
        activity.setAuthor(author.getName());

        Activity savedActivity = activityRepository.save(activity);

        messagingTemplate.convertAndSend(
            "/topic/workspaces/" + savedActivity.getProjectId()
                + "/activities",
            savedActivity
        );

        return savedActivity;
    }

    public record CreateActivityRequest(
        String projectId,
        Long taskId,
        String action,
        String description,
        String author
    ) {}
}
