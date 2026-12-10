
package com.syncspace.backend.workspace;

import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkspaceRepository
        extends JpaRepository<Workspace, String> {
}
