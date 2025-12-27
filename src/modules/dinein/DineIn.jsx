
import React, { useState } from 'react';
import FloorPlan from '../floor-plan/FloorPlan';
import CurrentOrder from '../orders/CurrentOrder';

const DineIn = ({ tables, menuItems }) => {
  const [selectedTable, setSelectedTable] = useState(null);

  const handleTableSelect = (table) => {
    setSelectedTable(table);
  };

  const handleBackToFloorPlan = () => {
    setSelectedTable(null);
  };

  if (selectedTable) {
    return (
      <CurrentOrder
        table={selectedTable}
        menuItems={menuItems}
        onBack={handleBackToFloorPlan}
      />
    );
  }

  return (
    <FloorPlan
      tables={tables}
      onTableSelect={handleTableSelect}
    />
  );
};

export default DineIn;
