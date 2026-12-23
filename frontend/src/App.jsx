import React from 'react'
import Navbar from "./Components/Navbar"
import Footer from './Components/Footer'
import { Outlet, Route, Routes } from 'react-router-dom'
import { HomeScreen, MovieDetails, MovieList, PageNotFounded, Login, Register, ForgotPassword, ResetPassword, WatchMovie, MiddleMovie, Booking, TrailerShow, Popular, UpComing, BookingSuccess, MyBookings, AdminBookings, AdminUsers, Profile } from "./Page"
import Search from './Page/Search'

const Layout = () => {
  return (
    <>
      <Navbar />
      <div className="pt-0"> {/* PT-0 because Hero is absolute or handled by page */}
        <Outlet />
      </div>
      <Footer />
    </>
  )
}

const App = () => {
  return (
    <div className="bg-black min-h-screen text-white">
      <Routes>
        {/* Layout with Navbar and Footer for most pages */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/Search" element={<Search />} />
          <Route path="/movies/Popular" element={<Popular endpoint="/movies/popular" />} />
          <Route path="/movies/Upcoming" element={<UpComing endpoint="/movies/upcoming" />} />
          <Route path="/movieDetails/:id" element={<MovieDetails />} />
          <Route path="/movieDetails/:id/movies/Trailer" element={<TrailerShow />} />
          <Route path="/movieDetails/:id/BookingTicket" element={<Booking endpoint="/movies" />} />
          <Route path="/MovieShowList" element={<MovieList endpoint="/movies" />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Guest routes & Fullscreen Views (No Navbar/Footer) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/watch/:id" element={<WatchMovie />} />
        <Route path='/BookingSuccess/:id' element={<BookingSuccess />} />
        <Route path="*" element={<PageNotFounded />} />
      </Routes>
    </div>
  )
}

export default App
