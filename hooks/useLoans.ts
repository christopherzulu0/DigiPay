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
    interestRate: number;
    duration: number;
}

const fetchLoans = async (): Promise<Loan[]> => {
    const response = await fetch('/api/loans')
    if (!response.ok) {
        throw new Error('Failed to fetch loans')
    }
    const data = await response.json()

    return data.map(loan => ({
        id: loan.id,
        categoryId: loan.loan?.id || 0,
        name: loan.loan?.name || 'Unknown Loan',
        amount: loan.amount || 0,
        remainingBalance: loan.remainingBalance || loan.amount,
        amountPaid: loan.amountPaid || 0,
        nextPayment: loan.lastPaymentDate ? new Date(loan.lastPaymentDate).toISOString().split('T')[0] : '',
        status: loan.status,
        interestRate: loan.loan?.percentage || 0,
        duration: loan.duration || 0
    }))
}

export const useLoans = () => {
    return useQuery<Loan[], Error>({
        queryKey: ['loans'],
        queryFn: fetchLoans,
    })
}

