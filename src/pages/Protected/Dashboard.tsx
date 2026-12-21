import {
    Badge,
    Box,
    Button,
    Flex,
    Heading,
    HStack,
    SimpleGrid,
    Stack,
    Table,
    Text,
} from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
    const navigate = useNavigate()

    const stats = [
        { label: 'Total Employees', value: '48', change: '+4 this month', color: 'blue' },
        { label: 'Active Users', value: '12', change: 'System admins & HR', color: 'green' },
        { label: 'Departments', value: '6', change: 'IT, HR, Finance, Ops', color: 'purple' },
        { label: 'On Leave Today', value: '3', change: 'Approved requests', color: 'orange' },
    ]

    const recentEmployees = [
        { id: 'EMP-001', name: 'Maria Santos', role: 'Software Developer', department: 'IT', status: 'Active' },
        { id: 'EMP-002', name: 'Juan Dela Cruz', role: 'HR Specialist', department: 'Human Resources', status: 'Active' },
        { id: 'EMP-003', name: 'Angela Reyes', role: 'Accountant', department: 'Finance', status: 'On Leave' },
        { id: 'EMP-004', name: 'Mark Villanueva', role: 'Operations Lead', department: 'Operations', status: 'Active' },
    ]

    return (
        <Stack w='100%' h='100%' gap='1.5rem'>
            {/* Header & Quick Actions */}
            <Flex justify='space-between' align={{ base: 'start', sm: 'center' }} direction={{ base: 'column', sm: 'row' }} gap='1rem'>
                <Box>
                    <Heading fontSize={{ base: '1.25rem', md: '1.5rem' }} fontWeight='600'>
                        Dashboard
                    </Heading>
                    <Text fontSize='0.875rem' color='fg.muted'>
                        Overview of your organization&apos;s employees and system activity
                    </Text>
                </Box>
                <HStack gap='0.75rem'>
                    <Button size='sm' colorPalette='blue' onClick={() => navigate('/employees')}>
                        Manage Employees
                    </Button>
                    <Button size='sm' variant='outline' onClick={() => navigate('/users')}>
                        Manage Users
                    </Button>
                </HStack>
            </Flex>

            {/* Summary Stat Cards */}
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap='1rem'>
                {stats.map((stat) => (
                    <Box
                        key={stat.label}
                        p='1.25rem'
                        bg='bg.subtle'
                        borderWidth='1px'
                        borderRadius='md'
                    >
                        <Text fontSize='0.875rem' color='fg.muted' fontWeight='500'>
                            {stat.label}
                        </Text>
                        <Text fontSize='1.75rem' fontWeight='700' my='0.25rem'>
                            {stat.value}
                        </Text>
                        <Badge colorPalette={stat.color} variant='subtle' size='sm'>
                            {stat.change}
                        </Badge>
                    </Box>
                ))}
            </SimpleGrid>

            {/* Recent Employees Table */}
            <Box bg='bg.subtle' borderWidth='1px' borderRadius='md' p='1.25rem'>
                <Heading fontSize='1rem' fontWeight='600' mb='1rem'>
                    Recent Employees
                </Heading>
                <Box overflowX='auto'>
                    <Table.Root size='sm' variant='outline'>
                        <Table.Header>
                            <Table.Row>
                                <Table.ColumnHeader>ID</Table.ColumnHeader>
                                <Table.ColumnHeader>Name</Table.ColumnHeader>
                                <Table.ColumnHeader>Role</Table.ColumnHeader>
                                <Table.ColumnHeader>Department</Table.ColumnHeader>
                                <Table.ColumnHeader>Status</Table.ColumnHeader>
                            </Table.Row>
                        </Table.Header>
                        <Table.Body>
                            {recentEmployees.map((emp) => (
                                <Table.Row key={emp.id}>
                                    <Table.Cell fontWeight='500'>{emp.id}</Table.Cell>
                                    <Table.Cell>{emp.name}</Table.Cell>
                                    <Table.Cell>{emp.role}</Table.Cell>
                                    <Table.Cell>{emp.department}</Table.Cell>
                                    <Table.Cell>
                                        <Badge colorPalette={emp.status === 'Active' ? 'green' : 'orange'}>
                                            {emp.status}
                                        </Badge>
                                    </Table.Cell>
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table.Root>
                </Box>
            </Box>
        </Stack>
    )
}