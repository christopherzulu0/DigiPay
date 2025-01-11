import { useMutation, useQueryClient } from '@tanstack/react-query'

interface PaymentData {
    loanId: number
    amount: number
    paymentMethod: string
}

const submitPayment = async (paymentData: PaymentData) => {
    const response = await fetch('/api/loans/payment', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
    })

    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to process payment')
    }

    return response.json()
}

export const useSubmitPayment = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: submitPayment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['loans'] })
        },
    })
}

