
package com.syncspace.backend.workspace;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/workspaces")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    @PostMapping
    public WorkspaceResponse registerWorkspace(
            @RequestBody WorkspaceRequest request,
            Principal principal) {

        if (request == null || principal == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid request"
            );
        }

        Workspace workspace = workspaceService.registerOrGetWorkspace(
            request.id(),
            request.name(),
            principal.getName()
        );

        return new WorkspaceResponse(
            workspace.getId(),
            workspace.getName()
        );
    }

    @GetMapping("/{workspaceId}/members")
    public List<WorkspaceService.MemberResponse> getMembers(
            @PathVariable String workspaceId,
            Principal principal) {

        return workspaceService.getMembers(
            workspaceId, principal.getName()
        );
    }

    @PostMapping("/{workspaceId}/members")
    public void addMember(
            @PathVariable String workspaceId,
            @RequestBody AddMemberRequest request,
            Principal principal) {

        workspaceService.addMember(
            workspaceId,
            request.email(),
            principal.getName()
        );
    }

    @DeleteMapping("/{workspaceId}/members/{userId}")
    public void removeMember(
            @PathVariable String workspaceId,
            @PathVariable Long userId,
            Principal principal) {

        workspaceService.removeMember(
            workspaceId,
            userId,
            principal.getName()
        );
    }

    public record WorkspaceRequest(String id, String name) {}

    public record WorkspaceResponse(String id, String name) {}

    public record AddMemberRequest(String email) {}
    @GetMapping
public List<WorkspaceService.WorkspaceSummary> getWorkspaces(
        Principal principal
) {
    return workspaceService.getUserWorkspaces(principal.getName());
}
}
