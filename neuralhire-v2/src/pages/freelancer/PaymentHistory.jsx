import DashboardLayout from '../../layouts/DashboardLayout.jsx';

import LiveRecords from '../client/LiveRecords.jsx';

function PaymentHistory() {

  return (

    <DashboardLayout>

      <LiveRecords
        role="freelancer"
        section="payments"
      />

    </DashboardLayout>

  );

}

export default PaymentHistory;