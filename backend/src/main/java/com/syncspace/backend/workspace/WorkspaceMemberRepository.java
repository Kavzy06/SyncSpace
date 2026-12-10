
package com.syncspace.backend.workspace;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkspaceMemberRepository
        extends JpaRepository<WorkspaceMember, Long> {

    boolean existsByWorkspace_IdAndUser_Email(
        String workspaceId,
        String email
    );

    boolean existsByWorkspace_IdAndUser_Id(
        String workspaceId,
        Long userId
    );

    List<WorkspaceMember> findAllByWorkspace_Id(String workspaceId);
    List<WorkspaceMember> findAllByUser_Email(String email);
}
