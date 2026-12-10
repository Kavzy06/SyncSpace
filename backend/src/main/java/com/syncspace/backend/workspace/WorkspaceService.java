
package com.syncspace.backend.workspace;

import java.util.List;

import com.syncspace.backend.user.User;
import com.syncspace.backend.user.UserRepository;
import com.syncspace.backend.notification.NotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public WorkspaceService(
            WorkspaceRepository workspaceRepository,
            WorkspaceMemberRepository memberRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.workspaceRepository = workspaceRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public Workspace createWorkspace(
            String id,
            String name,
            String email) {

        if (id == null || id.isBlank()
                || name == null || name.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Workspace ID and name are required"
            );
        }

        if (workspaceRepository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Workspace ID already exists"
            );
        }

        User owner = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "User not found"
            ));

        Workspace workspace = new Workspace();
        workspace.setId(id);
        workspace.setName(name.trim());
        workspace.setOwner(owner);

        Workspace savedWorkspace =
            workspaceRepository.save(workspace);

        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspace(savedWorkspace);
        member.setUser(owner);
        member.setRole("OWNER");

        memberRepository.save(member);

        return savedWorkspace;
    }

    public boolean isMember(String workspaceId, String email) {
        return memberRepository
            .existsByWorkspace_IdAndUser_Email(workspaceId, email);
    }

    public void requireMember(String workspaceId, String email) {
        if (!isMember(workspaceId, email)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You are not a member of this workspace"
            );
        }
    }

    private Workspace getWorkspace(String workspaceId) {
        return workspaceRepository.findById(workspaceId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Workspace not found"
            ));
    }

    private void requireOwner(Workspace workspace, String email) {
        if (!workspace.getOwner().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only the workspace owner can manage members"
            );
        }
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> getMembers(
            String workspaceId,
            String email) {

        requireMember(workspaceId, email);

        return memberRepository.findAllByWorkspace_Id(workspaceId)
            .stream()
            .map(member -> new MemberResponse(
                member.getUser().getId(),
                member.getUser().getName(),
                member.getUser().getEmail(),
                member.getRole()
            ))
            .toList();
    }

    @Transactional
    public void addMember(
            String workspaceId,
            String memberEmail,
            String ownerEmail) {

        Workspace workspace = getWorkspace(workspaceId);
        requireOwner(workspace, ownerEmail);

        if (memberEmail == null || memberEmail.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Member email is required"
            );
        }

        String normalizedEmail = memberEmail.trim();

        User user = userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "No SyncSpace user found with this email"
            ));

        if (memberRepository.existsByWorkspace_IdAndUser_Id(
                workspaceId, user.getId())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "User is already a workspace member"
            );
        }

        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspace(workspace);
        member.setUser(user);
        member.setRole("MEMBER");

        memberRepository.save(member);

        notificationService.notifyUserId(String.valueOf(user.getId()), "WORKSPACE_INVITE",
            "You were added to workspace: " + workspace.getName(),
            workspace.getId(), null);
    }

    @Transactional
    public void removeMember(
            String workspaceId,
            Long userId,
            String ownerEmail) {

        Workspace workspace = getWorkspace(workspaceId);
        requireOwner(workspace, ownerEmail);

        WorkspaceMember member = memberRepository
            .findAllByWorkspace_Id(workspaceId)
            .stream()
            .filter(m -> m.getUser().getId().equals(userId))
            .findFirst()
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Workspace member not found"
            ));

        if ("OWNER".equals(member.getRole())
                || workspace.getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "The workspace owner cannot be removed"
            );
        }

        memberRepository.delete(member);
    }
    public List<WorkspaceSummary> getUserWorkspaces(String email) {
    return memberRepository.findAllByUser_Email(email)
            .stream()
            .map(member -> new WorkspaceSummary(
                    member.getWorkspace().getId(),
                    member.getWorkspace().getName()
            ))
            .toList();
}

public record WorkspaceSummary(String id, String name) {}

    @Transactional
    public Workspace registerOrGetWorkspace(
            String id,
            String name,
            String email) {

        if (id == null || id.isBlank()
                || name == null || name.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Workspace ID and name are required"
            );
        }

        var existing = workspaceRepository.findById(id);

        if (existing.isPresent()) {
            requireMember(id, email);
            return existing.get();
        }

        return createWorkspace(id, name, email);
    }

    public record MemberResponse(
        Long id,
        String name,
        String email,
        String role
    ) {}
}
