import DashboardLayout from '../../layouts/DashboardLayout.jsx';

import LiveWork from '../client/LiveWork.jsx';

function AssignedProjects() {

  return (

    <DashboardLayout>

      <LiveWork
        role="freelancer"
        section="assignments"
      />

    </DashboardLayout>

  );

}

export default AssignedProjects;