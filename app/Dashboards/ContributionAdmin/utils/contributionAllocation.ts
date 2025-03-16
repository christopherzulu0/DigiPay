import { addMonths, format } from 'date-fns';

interface AllocationResult {
  allocation: { month: string; amount: number }[];
  remainingAmount: number;
}

export function allocateContribution(
  contributedAmount: number,
  monthlyRequirement: number,
  lastPaidMonth: Date
): AllocationResult {
  console.log('Starting allocation with:', {
    contributedAmount,
    monthlyRequirement,
    lastPaidMonth: lastPaidMonth.toISOString()
  });

  if (!monthlyRequirement || monthlyRequirement <= 0) {
    console.warn('Invalid monthly requirement:', monthlyRequirement);
    return {
      allocation: [],
      remainingAmount: contributedAmount
    };
  }

  const allocation: { month: string; amount: number }[] = [];
  let remainingAmount = contributedAmount;
  let currentMonth = lastPaidMonth;

  // Keep allocating as long as the remaining amount is greater than or equal to the monthly requirement
  while (remainingAmount >= monthlyRequirement) {
    // Move to the next month before allocation
    currentMonth = addMonths(currentMonth, 1);
    
    // Allocate the monthly requirement
    allocation.push({
      month: currentMonth.toISOString(),
      amount: monthlyRequirement
    });
    
    // Subtract the allocated amount
    remainingAmount = Number((remainingAmount - monthlyRequirement).toFixed(2));
    
    console.log('Allocation step:', {
      month: format(currentMonth, 'MMM yyyy'),
      allocated: monthlyRequirement,
      remaining: remainingAmount
    });
  }

  const result = {
    allocation,
    remainingAmount
  };
  
  console.log('Final allocation result:', result);
  return result;
}

