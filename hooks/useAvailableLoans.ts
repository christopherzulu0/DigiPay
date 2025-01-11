import { useQuery } from '@tanstack/react-query'

interface LoanType {
    id: number
    name: string
    amount: number
    duration: number
    percentage: number
}

const fetchAvailableLoans = async (): Promise<LoanType[]> => {
    const response = await fetch('/api/loans/types')
    if (!response.ok) {
        throw new Error('Failed to fetch available loans')
    }
    return response.json()
}

export const useAvailableLoans = () => {
    return useQuery<LoanType[], Error>({
        queryKey: ['availableLoans'],
        queryFn: fetchAvailableLoans,
    })
}

