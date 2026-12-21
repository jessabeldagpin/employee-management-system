import { useEffect, useState, type FormEvent } from 'react'
import { Button, CloseButton, Dialog, Field, Input, Portal, SimpleGrid } from '@chakra-ui/react'
import {
    EMPLOYEE_FIELDS,
    EMPTY_EMPLOYEE_FORM,
    type Employee,
    type EmployeeFormValues,
} from '@/types/employee'

interface EmployeeFormDialogProps {
    open: boolean
    employee: Employee | null
    onClose: () => void
    onSubmit: (values: EmployeeFormValues) => Promise<void>
}

export default function EmployeeFormDialog({
    open,
    employee,
    onClose,
    onSubmit,
}: EmployeeFormDialogProps) {
    const [values, setValues] = useState<EmployeeFormValues>(EMPTY_EMPLOYEE_FORM)
    const [errors, setErrors] = useState<Partial<Record<keyof EmployeeFormValues, string>>>({})
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (open) {
            setValues(
                employee
                    ? {
                          f_name: employee.f_name,
                          m_name: employee.m_name ?? '',
                          l_name: employee.l_name,
                          ext_name: employee.ext_name ?? '',
                          email: employee.email,
                          phone: employee.phone,
                      }
                    : EMPTY_EMPLOYEE_FORM
            )
            setErrors({})
            setSaving(false)
        }
    }, [open, employee])

    const validate = (): boolean => {
        const nextErrors: Partial<Record<keyof EmployeeFormValues, string>> = {}
        const nameRegex = /^[a-zA-Z\s'-]+$/
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        const phoneRegex = /^(09|\+639)\d{9}$/

        if (!values.f_name.trim()) {
            nextErrors.f_name = 'First name is required.'
        } else if (!nameRegex.test(values.f_name.trim())) {
            nextErrors.f_name = 'Use letters, spaces, hyphens, or apostrophes only.'
        }

        if (values.m_name.trim() && !nameRegex.test(values.m_name.trim())) {
            nextErrors.m_name = 'Use letters, spaces, hyphens, or apostrophes only.'
        }

        if (!values.l_name.trim()) {
            nextErrors.l_name = 'Last name is required.'
        } else if (!nameRegex.test(values.l_name.trim())) {
            nextErrors.l_name = 'Use letters, spaces, hyphens, or apostrophes only.'
        }

        if (!values.email.trim()) {
            nextErrors.email = 'Email address is required.'
        } else if (!emailRegex.test(values.email.trim())) {
            nextErrors.email = 'Enter a valid email address.'
        }

        const cleanPhone = values.phone.replace(/[\s-]/g, '')
        if (!cleanPhone) {
            nextErrors.phone = 'Phone number is required.'
        } else if (!phoneRegex.test(cleanPhone)) {
            nextErrors.phone = 'Use a valid PH mobile number (e.g., 09171234567).'
        }

        setErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (saving || !validate()) return

        setSaving(true)
        try {
            await onSubmit({
                f_name: values.f_name.trim(),
                m_name: values.m_name.trim(),
                l_name: values.l_name.trim(),
                ext_name: values.ext_name.trim(),
                email: values.email.trim().toLowerCase(),
                phone: values.phone.replace(/[\s-]/g, ''),
            })
            onClose()
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(details) => {
                if (!details.open && !saving) onClose()
            }}
            placement='center'
        >
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner px='1rem'>
                    <Dialog.Content maxW='32rem' borderRadius='sm'>
                        <form onSubmit={handleSubmit} noValidate>
                            <Dialog.Header>
                                <Dialog.Title fontSize='1.125rem'>
                                    {employee ? 'Update Employee' : 'Add Employee'}
                                </Dialog.Title>
                            </Dialog.Header>
                            <Dialog.Body>
                                <SimpleGrid columns={{ base: 1, sm: 2 }} gap='0.875rem'>
                                    {EMPLOYEE_FIELDS.map((field) => (
                                        <Field.Root
                                            key={field.key}
                                            required={field.required}
                                            invalid={Boolean(errors[field.key])}
                                        >
                                            <Field.Label fontSize='0.8125rem'>
                                                {field.label}
                                            </Field.Label>
                                            <Input
                                                type={field.type ?? 'text'}
                                                value={values[field.key]}
                                                disabled={saving}
                                                onChange={(e) => {
                                                    const val = e.target.value
                                                    setValues((prev) => ({
                                                        ...prev,
                                                        [field.key]: val,
                                                    }))
                                                    if (errors[field.key]) {
                                                        setErrors((prev) => ({
                                                            ...prev,
                                                            [field.key]: undefined,
                                                        }))
                                                    }
                                                }}
                                                placeholder={field.placeholder}
                                                h='2.5rem'
                                                fontSize='0.875rem'
                                            />
                                            {errors[field.key] && (
                                                <Field.ErrorText fontSize='0.75rem'>
                                                    {errors[field.key]}
                                                </Field.ErrorText>
                                            )}
                                        </Field.Root>
                                    ))}
                                </SimpleGrid>
                            </Dialog.Body>
                            <Dialog.Footer gap='0.5rem'>
                                <Button
                                    type='button'
                                    variant='outline'
                                    size='sm'
                                    onClick={onClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type='submit'
                                    size='sm'
                                    loading={saving}
                                    disabled={saving}
                                >
                                    {employee ? 'Update' : 'Add'}
                                </Button>
                            </Dialog.Footer>
                            <Dialog.CloseTrigger asChild>
                                <CloseButton size='sm' disabled={saving} />
                            </Dialog.CloseTrigger>
                        </form>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}
