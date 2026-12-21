import { Box, Flex } from '@chakra-ui/react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Header from '@/components/Layout/Header'
import { getAuthSession } from '@/utils/auth'

export default function ProtectedLayout() {
    const { pathname } = useLocation()
    const session = getAuthSession()

    if (!session) {
        return <Navigate to='/login' replace />
    }

    if (pathname === '/users' && !session.is_admin) {
        return <Navigate to='/dashboard' replace />
    }

    return (
        <Flex direction='column' minH='100vh' w='100%'>
            <Header />
            <Box as='main' flex='1' w='100%' p={{ base: 4, md: 6 }}>
                <Outlet />
            </Box>
        </Flex>
    )
}
