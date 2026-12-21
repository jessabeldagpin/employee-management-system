import { useState, type FormEvent } from 'react'
import { Button, CloseButton, Dialog, Field, Input, Portal, Stack, Text } from '@chakra-ui/react'
import { EMPLOYEE_FIELDS, EMPTY_EMPLOYEE_FORM, type Employee, type EmployeeFormValues } from '@/types/employee'
import { decryptPhone } from '@/utils/crypto'

interface EmployeeFormDialogProps {
    open: boolean
    employee: Employee | null
    onClose: () => void
    onSubmit: (values: EmployeeFormValues) => Promise<void>
}

export default function EmployeeFormDialog({ open, employee, onClose, onSubmit }: EmployeeFormDialogProps) {
    const [values, setValues] = useState<EmployeeFormValues>(() =>
        employee
            ? {
                  f_name: employee.f_name,
                  m_name: employee.m_name || '',
                  l_name: employee.l_name,
                  ext_name: employee.ext_name || '',
                  email: employee.email,
                  phone: decryptPhone(employee.phone),
              }
            : EMPTY_EMPLOYEE_FORM
    )
    const [errors, setErrors] = useState<Partial<Record<keyof EmployeeFormValues, string>>>({})
    const [saving, setSaving] = useState(false)

    const validateForm = (): boolean => {
        const nextErrors: Partial<Record<keyof EmployeeFormValues, string>> = {}
        const nameRegex = /^[a-zA-Z\s.-]+$/
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        const phoneRegex = /^(09|\+639)\d{9}$/

        if (!values.f_name.trim()) {
            nextErrors.f_name = 'First name is required.'
        } else if (!nameRegex.test(values.f_name.trim())) {
            nextErrors.f_name = 'First name must contain letters only.'
        }

        if (values.m_name.trim() && !nameRegex.test(values.m_name.trim())) {
            nextErrors.m_name = 'Middle name must contain letters only.'
        }

        if (!values.l_name.trim()) {
            nextErrors.l_name = 'Last name is required.'
        } else if (!nameRegex.test(values.l_name.trim())) {
            nextErrors.l_name = 'Last name must contain letters only.'
        }

        if (values.ext_name.trim() && !/^[a-zA-Z0-9\s.-]+$/.test(values.ext_name.trim())) {
            nextErrors.ext_name = 'Invalid name extension format.'
        }

        if (!values.email.trim()) {
            nextErrors.email = 'Email address is required.'
        } else if (!emailRegex.test(values.email.trim())) {
            nextErrors.email = 'Enter a valid email address (e.g., name@company.com).'
        }

        const cleanPhone = values.phone.replace(/[\s-]/g, '')
        if (!cleanPhone) {
            nextErrors.phone = 'Phone number is required.'
        } else if (!phoneRegex.test(cleanPhone)) {
            nextErrors.phone = 'Enter a valid PH mobile number (e.g., 09171234567 or +639171234567).'
        }

        setErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (!validateForm()) return

        setSaving(true)
        await onSubmit({
            ...values,
            phone: values.phone.replace(/[\s-]/g, ''),
        })
        setSaving(false)
        onClose()
    }

    return (
        <Dialog.Root open={open} onOpenChange={(details) => { if (!details.open) onClose() }} placement='center'>
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner px='1rem'>
                    <Dialog.Content maxW='28rem' borderRadius='sm'>
                        <form onSubmit={handleSubmit} noValidate>
                            <Dialog.Header>
                                <Dialog.Title fontSize='1.125rem'>{employee ? 'Update Employee' : 'Add Employee'}</Dialog.Title>
                            </Dialog.Header>
                            <Dialog.Body>
                                <Stack gap='0.875rem'>
                                    {EMPLOYEE_FIELDS.map((field) => {
                                        const fieldError = errors[field.key]
                                        return (
                                            <Field.Root key={field.key} required={field.required} invalid={Boolean(fieldError)}>
                                                <Field.Label fontSize='0.8125rem'>{field.label}</Field.Label>
                                                <Input
                                                    type={field.type ?? 'text'}
                                                    value={values[field.key]}
                                                    onChange={(e) => {
                                                        if (fieldError) setErrors((prev) => ({ ...prev, [field.key]: undefined }))
                                                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                                                    }}
                                                    placeholder={field.placeholder}
                                                    h='2.5rem'
                                                    fontSize='0.875rem'
                                                />
                                                {fieldError && <Text fontSize='0.75rem' color='fg.error'>{fieldError}</Text>}
                                            </Field.Root>
                                        )
                                    })}
                                </Stack>
                            </Dialog.Body>
                            <Dialog.Footer gap='0.5rem'>
                                <Button type='button' variant='outline' size='sm' onClick={onClose}>Cancel</Button>
                                <Button type='submit' size='sm' loading={saving}>{employee ? 'Update' : 'Add'}</Button>
                            </Dialog.Footer>
                            <Dialog.CloseTrigger asChild>
                                <CloseButton size='sm' />
                            </Dialog.CloseTrigger>
                        </form>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}
