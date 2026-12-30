import type { ReactElement } from 'react';
import { Col, Row, Space } from '../../components/ui';
import { useAuth } from '../../hooks';
import {
  ProfileCoverCard,
  ProfileInfoCard,
  ProfileSecurityCard,
  ProfileWorkspacesCard,
} from './components';

export function ProfilePage(): ReactElement | null {
  const { user, workspaces, currentWorkspace, selectWorkspace, refreshAccount } =
    useAuth();

  if (!user) {
    return null;
  }

  return (
    <Space direction="vertical" size={20} className="w-full">
      <ProfileCoverCard user={user} workspaceCount={workspaces.length} />

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={12}>
          <ProfileInfoCard user={user} onUpdated={refreshAccount} />
        </Col>
        <Col xs={24} lg={12}>
          <ProfileSecurityCard user={user} onUpdated={refreshAccount} />
        </Col>
      </Row>

      <ProfileWorkspacesCard
        workspaces={workspaces}
        currentWorkspaceId={currentWorkspace?.id ?? null}
        onSelectWorkspace={selectWorkspace}
      />
    </Space>
  );
}
