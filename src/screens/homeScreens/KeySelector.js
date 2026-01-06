import React, { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';

const KeySelector = () => {
  const selectedRestaurantId = useSelector((state) => state.user.selectedRestaurantId);
  const publishableKey = useMemo(() => {
    return selectedRestaurantId === 6 || selectedRestaurantId === 7
      ? "pk_test_51QNGT8FGdKOFryrC9FVm2mGlD6oETUsWHpIAbZ8LZrlncmX7D7zhQZSHF9qyYNhDLfswayThGn214mvc0KE705aj00ibmp2Q5l"
      : "pk_test_51QNHZSKCNEqYURHWGMmdJMji7MOavbhQSMlTfnRfVa9qB7JYy3BM83r7jCBgTMWSMCnDHsNOFy4VNVCorVKzvR8v007PUIkdIt";
  }, [selectedRestaurantId]);
  return publishableKey;
};

export default KeySelector;
