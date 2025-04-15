import { useQuery } from '@tanstack/react-query'

interface Loan {
    id: number;
    categoryId: number;
    name: string;
    amount: number;
    remainingBalance: number;
    amountPaid: number;
    nextPayment: string;
    status: string;
    PaymentStatus: string;
    interestRate: number;
    duration: number;
    isPaid: boolean;
}

const fetchLoans = async (): Promise<Loan[]> => {
    const response = await fetch('/api/loans')
    if (!response.ok) {
        throw new Error('Failed to fetch loans')
    }
    const data = await response.json()
    
    console.log('Raw loan data:', data)

    return data.map(loan => {
        // Calculate if the loan is fully paid
        const remainingBalance = loan.remainingBalance !== undefined ? loan.remainingBalance : loan.amount;
        const isPaid = remainingBalance <= 0 || loan.status === 'PAID';
        
        return {
            id: Number(loan.id),
            categoryId: loan.loan?.id || 0,
            name: loan.loan?.name || 'Unknown Loan',
            amount: loan.amount || 0,
            remainingBalance: remainingBalance,
            amountPaid: loan.amountPaid || 0,
            nextPayment: loan.lastPaymentDate ? new Date(loan.lastPaymentDate).toISOString().split('T')[0] : '',
            status: loan.status,
            PaymentStatus: loan.PaymentStatus || 'PENDING',
            interestRate: loan.loan?.percentage || 0,
            duration: loan.duration || 0,
            isPaid
        }
    })
}

export const useLoans = () => {
    return useQuery<Loan[], Error>({
        queryKey: ['loans'],
        queryFn: fetchLoans,
    })
}

