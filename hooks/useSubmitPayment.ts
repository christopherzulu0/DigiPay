import { useMutation, useQueryClient } from '@tanstack/react-query'

interface PaymentData {
    loanId: number
    amount: number
    paymentMethod: string
}

const submitPayment = async (paymentData: PaymentData) => {
    console.log('Submitting payment data:', paymentData)
    
    try {
        const response = await fetch('/api/loans/payment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(paymentData),
        })

        if (!response.ok) {
            const errorData = await response.json()
            console.error('Payment API error:', errorData)
            throw new Error(errorData.error || 'Failed to process payment')
        }

        return response.json()
    } catch (error) {
        console.error('Payment submission error:', error)
        throw error
    }
}

export const useSubmitPayment = () => {
    const queryClient = useQueryClient()

    const mutation = useMutation({
        mutationFn: submitPayment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['loans'] })
        },
    })

    return {
        ...mutation,
        isPending: !!mutation.isPending
    }
}

