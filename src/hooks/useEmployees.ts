import { useEffect, useState } from 'react'
import { EMPLOYEE_TABLE, type Employee, type EmployeeFormValues } from '@/types/employee'
import { encryptPhone } from '@/utils/crypto'
import { notifyTransaction } from '@/utils/notify'
import { supabaseRest } from '@/utils/supabaseRest'

const sortByFirstName = (list: Employee[]) => [...list].sort((a, b) => a.f_name.localeCompare(b.f_name))

export function useEmployees() {
    const [employees, setEmployees] = useState<Employee[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true
        supabaseRest<Employee[]>(`${EMPLOYEE_TABLE}?select=*&order=f_name.asc`).then(({ ok, data }) => {
            if (!active) return
            if (ok && Array.isArray(data)) setEmployees(sortByFirstName(data))
            setLoading(false)
        })
        return () => { active = false }
    }, [])

    const addEmployee = async (values: EmployeeFormValues) => {
        const payload: EmployeeFormValues = {
            ...values,
            f_name: values.f_name.trim(),
            m_name: values.m_name.trim(),
            l_name: values.l_name.trim(),
            ext_name: values.ext_name.trim(),
            email: values.email.trim(),
            phone: encryptPhone(values.phone),
        }

        const { ok, data } = await supabaseRest<Employee[]>(EMPLOYEE_TABLE, {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify(payload),
        })

        if (!ok) {
            notifyTransaction(false, 'Employee added', 'Failed to add employee')
            return
        }

        const next: Employee = data?.[0] ?? { id: crypto.randomUUID(), ...payload }
        setEmployees((prev) => sortByFirstName([...prev, next]))
        notifyTransaction(true, 'Employee added', 'Failed to add employee')
    }

    const updateEmployee = async (id: string, values: EmployeeFormValues) => {
        const payload: EmployeeFormValues = {
            ...values,
            f_name: values.f_name.trim(),
            m_name: values.m_name.trim(),
            l_name: values.l_name.trim(),
            ext_name: values.ext_name.trim(),
            email: values.email.trim(),
            phone: encryptPhone(values.phone),
        }

        const { ok } = await supabaseRest<Employee[]>(`${EMPLOYEE_TABLE}?id=eq.${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify(payload),
        })

        if (!ok) {
            notifyTransaction(false, 'Employee updated', 'Failed to update employee')
            return
        }

        setEmployees((prev) => sortByFirstName(prev.map((emp) => (emp.id === id ? { ...emp, ...payload } : emp))))
        notifyTransaction(true, 'Employee updated', 'Failed to update employee')
    }

    const deleteEmployee = async (id: string) => {
        const { ok } = await supabaseRest<null>(`${EMPLOYEE_TABLE}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' })

        if (!ok) {
            notifyTransaction(false, 'Employee deleted', 'Failed to delete employee')
            return
        }

        setEmployees((prev) => prev.filter((emp) => emp.id !== id))
        notifyTransaction(true, 'Employee deleted', 'Failed to delete employee')
    }

    return { employees, loading, addEmployee, updateEmployee, deleteEmployee }
}
