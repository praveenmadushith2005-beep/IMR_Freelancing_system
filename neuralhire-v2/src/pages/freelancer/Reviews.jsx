import DashboardLayout from '../../layouts/DashboardLayout.jsx';

import LiveRecords from '../client/LiveRecords.jsx';

function Reviews() {

  return (

    <DashboardLayout>

      <LiveRecords
        role="freelancer"
        section="reviews"
      />

    </DashboardLayout>

  );

}

export default Reviews;