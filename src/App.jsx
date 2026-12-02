import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import Home from './pages/Home.jsx'
import SignIn from './pages/auth/SignIn.jsx'
import SignUp from './pages/auth/SignUp.jsx'
import RoomResults from './pages/rooms/RoomResults.jsx'
import RoomDetails from './pages/rooms/RoomDetails.jsx'
import RoomCheckout from './pages/rooms/RoomCheckout.jsx'
import BookingConfirmation from './pages/BookingConfirmation.jsx'
import ClassesHome from './pages/classes/ClassesHome.jsx'
import ClassesCalendar from './pages/classes/ClassesCalendar.jsx'
import ClassDetails from './pages/classes/ClassDetails.jsx'
import ClassCheckout from './pages/classes/ClassCheckout.jsx'
import TeachForm from './pages/classes/TeachForm.jsx'
import TeachAvailability from './pages/classes/TeachAvailability.jsx'
import { TransportHome, TransportServices } from './pages/transport/TransportHome.jsx'
import ShuttleSchedule from './pages/transport/ShuttleSchedule.jsx'
import RideDetails from './pages/transport/RideDetails.jsx'
import RideCheckout from './pages/transport/RideCheckout.jsx'
import DriveAvailability from './pages/transport/DriveAvailability.jsx'
import DriveCredentials from './pages/transport/DriveCredentials.jsx'
import HomeCareHome from './pages/homecare/HomeCareHome.jsx'
import CareSlots from './pages/homecare/CareSlots.jsx'
import CareDetails from './pages/homecare/CareDetails.jsx'
import CareCheckout from './pages/homecare/CareCheckout.jsx'
import CareProvideSlots from './pages/homecare/CareProvideSlots.jsx'
import CareQualifications from './pages/homecare/CareQualifications.jsx'
import DonationsHome, { AnonymousThankYou } from './pages/donations/DonationsHome.jsx'
import DonatePage from './pages/donations/DonatePage.jsx'
import MyBookings from './pages/account/MyBookings.jsx'
import Profile from './pages/account/Profile.jsx'
import { NotFound } from './pages/StatusPage.jsx'

const authed = (element) => <RequireAuth>{element}</RequireAuth>

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="sign-in" element={<SignIn />} />
        <Route path="sign-up" element={<SignUp />} />

        <Route path="rooms" element={<RoomResults />} />
        <Route path="rooms/:roomId" element={<RoomDetails />} />
        <Route path="rooms/:roomId/checkout" element={authed(<RoomCheckout />)} />
        <Route path="bookings/:ref" element={authed(<BookingConfirmation />)} />

        <Route path="classes" element={<ClassesHome />} />
        <Route path="classes/calendar" element={<ClassesCalendar />} />
        <Route path="classes/session/:sessionId" element={<ClassDetails />} />
        <Route path="classes/session/:sessionId/checkout" element={authed(<ClassCheckout />)} />
        <Route path="classes/teach" element={authed(<TeachForm />)} />
        <Route path="classes/teach/availability" element={authed(<TeachAvailability />)} />

        <Route path="transport" element={<TransportHome />} />
        <Route path="transport/services" element={<TransportServices />} />
        <Route path="transport/shuttle" element={<ShuttleSchedule />} />
        <Route path="transport/ride" element={<RideDetails />} />
        <Route path="transport/ride/checkout" element={authed(<RideCheckout />)} />
        <Route path="transport/drive" element={authed(<DriveAvailability />)} />
        <Route path="transport/drive/credentials" element={authed(<DriveCredentials />)} />

        <Route path="home-care" element={<HomeCareHome />} />
        <Route path="home-care/book" element={<CareSlots />} />
        <Route path="home-care/book/details" element={authed(<CareDetails />)} />
        <Route path="home-care/book/checkout" element={authed(<CareCheckout />)} />
        <Route path="home-care/provide" element={authed(<CareProvideSlots />)} />
        <Route path="home-care/provide/qualifications" element={authed(<CareQualifications />)} />

        <Route path="donate" element={<DonationsHome />} />
        <Route path="donate/anonymous" element={<DonatePage anonymous />} />
        <Route path="donate/registered" element={authed(<DonatePage anonymous={false} />)} />
        <Route path="donate/thank-you" element={<AnonymousThankYou />} />

        <Route path="my-bookings" element={authed(<MyBookings />)} />
        <Route path="profile" element={authed(<Profile />)} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
