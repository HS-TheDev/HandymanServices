import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import SplashScreen from "./src/screens/splashscreen";
import LoginScreen from "./src/screens/loginscreen";
import SignupScreen from "./src/screens/signupscreen";
import HandymanForm from "./src/screens/handyman/handymanform";
import CustomerForm from "./src/screens/customer/customerform";
import ScheduleScreen from "./src/screens/handyman/schedulescreen";
import MapScreen from "./src/screens/mapsscreen";
import ServicesScreen from "./src/screens/handyman/servicesscreen";
import HandymanNavbar from "./src/screens/handyman/handymanNavbar";
import Services from "./src/components/services";
import BottomNav from "./src/components/navbar";
import TopProfileContainer from "./src/components/profilecontainer";
import HandymanBookings from "./src/screens/handyman/handymanBookings";
import HandymanProfile from "./src/screens/handyman/HandymanProfile/handymanProfile";
import AdminNavbar from "./src/screens/admin/adminnavbar";
import AdminDashboard from "./src/screens/admin/admindashboard";
import ServicesDashboard from "./src/screens/admin/AdminDashboard/ServicesDashboard/ServicesDashboard";
import AllServices from "./src/screens/admin/AdminDashboard/ServicesDashboard/AllServices";
import AddServiceForm from "./src/screens/admin/AdminDashboard/ServicesDashboard/AddServiceForm";
import AddSubServiceForm from "./src/screens/admin/AdminDashboard/ServicesDashboard/AddSubServiceForm";
import CustomerNavbar from "./src/screens/customer/CustomerNavbarComponents/CustomerNavbar";
import CustomerProfile from "./src/screens/customer/CustomerNavbarComponents/customerProfile";
import CustomerBookings from "./src/screens/customer/CustomerNavbarComponents/customerBookings";
import CustomerHome from "./src/screens/customer/CustomerNavbarComponents/customerHome";
import CustomerSubservices from "./src/screens/customer/CustomerNavbarComponents/CustomerSubservices";
import SearchScreen from "./src/screens/customer/CustomerNavbarComponents/searchScreen";
import AvailableHandymen from "./src/screens/customer/CustomerNavbarComponents/AvailableHandymen";
import HandymanRequest from "./src/screens/handyman/handymanRequest";
import RateCustomer from "./src/screens/handyman/rateCustomer";
import RateHandyman from "./src/screens/customer/CustomerNavbarComponents/rateHandyman";
import HandymanCertificateOptions from "./src/screens/handyman/HandymanProfile/handymanCertificateOptions";
import ViewCertifications from "./src/screens/handyman/HandymanProfile/viewCertifications";
import AddCertifications from "./src/screens/handyman/HandymanProfile/addCertifications";
import InstituteNavbar from "./src/screens/institute/InstituteNavbar";
import InstituteProfile from "./src/screens/institute/InstituteProfile";
import InstituteDashboard from "./src/screens/institute/InstituteDashboard";
import CertificationRequests from "./src/screens/institute/CertificationRequests";
import AddCourses from "./src/screens/institute/AddCourses";
import HandymanEditProfile from "./src/screens/handyman/HandymanProfile/handymanEditProfile";
import EditLocationMap from "./src/screens/handyman/HandymanProfile/EditLocationMap";
import PricingPlans from "./src/screens/admin/AdminDashboard/PricingPlans";
import AddInstitute from "./src/screens/admin/AdminDashboard/AddInstitute";
import AllInstitutes from "./src/screens/admin/AdminDashboard/AllInstitutes";
import PromoteScreen from "./src/screens/admin/AdminDashboard/PromoteScreen";
import CustomerReview from "./src/screens/admin/AdminDashboard/CustomerReview";
import HandymanReview from "./src/screens/admin/AdminDashboard/HandymanReview";
import UpdateLocationMap from "./src/screens/handyman/HandymanProfile/UpdateLocationMap";
import SetPriceModal from "./src/screens/handyman/SetPriceModal";
import CheckDataScreen from "./src/screens/institute/CheckDataOptionsScreen";
import CheckRequest from "./src/screens/institute/CheckRequest";
import CheckDataOptionsScreen from "./src/screens/institute/CheckDataOptionsScreen";
import RegisteredStudentsScreen from "./src/screens/institute/RegisteredStudentsScreen";
import AddStudent from "./src/screens/institute/AddStudent";
import SearchMapScreen from "./src/screens/customer/CustomerNavbarComponents/searchMapScreen";
import TrainingDashboard from "./src/screens/admin/AdminDashboard/Training/TrainingDashboard";
import NeedTraining from "./src/screens/admin/AdminDashboard/Training/NeedTraining";
import CreateSession from "./src/screens/admin/AdminDashboard/Training/CreateSession";
import FindMasters from "./src/screens/admin/AdminDashboard/Training/FindMasters";
import CheckSession from "./src/screens/admin/AdminDashboard/Training/CheckSession";
import ViewSessions from "./src/screens/admin/AdminDashboard/Training/ViewSessions";
import SessionInfo from "./src/screens/admin/AdminDashboard/Training/SessionInfo";
import MasterDashboard from "./src/screens/master/MasterDashboard";
import Attendance from "./src/screens/master/Attendance";
import MyTrainee from "./src/screens/master/MyTrainee";
import MySessions from "./src/screens/master/MySessions";
import SessionRequests from "./src/screens/master/SessionRequests";
import ReportHandyman from "./src/screens/customer/CustomerNavbarComponents/ReportHandyman";
import CheckReports from "./src/screens/admin/AdminDashboard/CheckReports";
import HandymanRescheduleBooking from "./src/screens/handyman/HandymanRescheduleBooking";
import RescheduleRequestCustomer from "./src/screens/customer/CustomerNavbarComponents/RescheduleRequestCustomer";
import HandymanStatsScreen from "./src/screens/handyman/HandymanProfile/HandymanStatsScreen";
import ProjectSearchResultScreen from "./src/screens/customer/CustomerNavbarComponents/ProjectSearchResult";
import Result from "./src/screens/master/Result";
import MySchedule from "./src/screens/master/MySchedule";


const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ⬇️ Tab screens

// function HandymanTabs() {
//   return (
//     <Tab.Navigator tabBar={(props) => <BottomNav {...props} />}>
//       <Tab.Screen name="ServicesScreen" component={ServicesScreen} />
//       <Tab.Screen name="Schedule" component={ScheduleScreen} />
//       <Tab.Screen name="Profile" component={CustomerForm} />
//     </Tab.Navigator>
//   );
// }

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Auth / onboarding stack */}
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="SignupScreen" component={SignupScreen} />
        <Stack.Screen name="Map" component={MapScreen} />

        {/* Handyman Screens */}
        <Stack.Screen name="ProfileContainer" component={TopProfileContainer} />
        <Stack.Screen name="HandymanForm" component={HandymanForm} />
        <Stack.Screen name="HandymanNavbar" component={HandymanNavbar} />
        <Stack.Screen name="Services" component={Services} />
        <Stack.Screen name="Schedule" component={ScheduleScreen} />
        <Stack.Screen name="ServicesScreen" component={ServicesScreen} />
        <Stack.Screen name="HandymanBookings" component={HandymanBookings} />
        <Stack.Screen name="HandymanProfile" component={HandymanProfile} />
        <Stack.Screen name="HandymanRequest" component={HandymanRequest} />
        <Stack.Screen name="RateCustomer" component={RateCustomer} />
        <Stack.Screen name="HandymanCertificateOptions" component={HandymanCertificateOptions} />
        <Stack.Screen name="ViewCertifications" component={ViewCertifications} />
        <Stack.Screen name="AddCertifications" component={AddCertifications} />
        <Stack.Screen name="HandymanEditProfile" component={HandymanEditProfile}/>
        <Stack.Screen name="EditLocationMap" component={EditLocationMap}/>
        <Stack.Screen name="UpdateLocationMap" component={UpdateLocationMap}/>
        <Stack.Screen name="SetPriceModal" component={SetPriceModal}/>
        <Stack.Screen name="HandymanRescheduleBooking" component={HandymanRescheduleBooking} />
        <Stack.Screen name="HandymanStatsScreen" component={HandymanStatsScreen} />

        {/* Admin Screens */}
        <Stack.Screen name="AdminNavbar" component={AdminNavbar} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
        <Stack.Screen name="ServicesDashboard" component={ServicesDashboard} />
        <Stack.Screen name="AllServices" component={AllServices} />
        <Stack.Screen name="AddServiceForm" component={AddServiceForm} />
        <Stack.Screen name="AddSubServiceForm" component={AddSubServiceForm} />
        <Stack.Screen name="PricingPlans" component={PricingPlans}/>
        <Stack.Screen name="AddInstitute" component={AddInstitute}/>
        <Stack.Screen name="PromoteScreen" component={PromoteScreen}/>
        <Stack.Screen name="CustomerReview" component={CustomerReview}/>
        <Stack.Screen name="HandymanReview" component={HandymanReview}/>
        <Stack.Screen name="TrainingDashboard" component={TrainingDashboard}/>
        <Stack.Screen name="NeedTraining" component={NeedTraining}/>
        <Stack.Screen name="CreateSession" component={CreateSession} />
        <Stack.Screen name="CheckSession" component={CheckSession} />
        <Stack.Screen name="FindMasters" component={FindMasters}/>
        <Stack.Screen name="ViewSessions" component={ViewSessions} />
        <Stack.Screen name="SessionInfo" component={SessionInfo} />
        <Stack.Screen name="CheckReports" component={CheckReports} />

        

        {/* Customer Screens */}
        <Stack.Screen name="CustomerNavbar" component={CustomerNavbar} />
        <Stack.Screen name="CustomerForm" component={CustomerForm} />
        <Stack.Screen name="CustomerProfile" component={CustomerProfile} />
        <Stack.Screen name="CustomerBookings" component={CustomerBookings} />
        <Stack.Screen name="CustomerHome" component={CustomerHome} />
        <Stack.Screen name="CustomerSubservices" component={CustomerSubservices} />
        <Stack.Screen name="SearchScreen" component={SearchScreen} />
        <Stack.Screen name="AvailableHandymen" component={AvailableHandymen} />
        <Stack.Screen name="RateHandyman" component={RateHandyman} />
        <Stack.Screen name="SearchMapScreen" component={SearchMapScreen}/>
        <Stack.Screen name="ReportHandyman" component={ReportHandyman}/>
        <Stack.Screen name="RescheduleRequestCustomer" component={RescheduleRequestCustomer}/>
        <Stack.Screen name="ProjectSearchResultScreen" component={ProjectSearchResultScreen}/>


      {/* Institute Screens */}
        <Stack.Screen name="InstituteNavbar" component={InstituteNavbar}/>
        <Stack.Screen name="InstituteProfile" component={InstituteProfile}/>
        <Stack.Screen name="InstituteDashboard" component={InstituteDashboard}/>
        {/* <Stack.Screen name="CertificationRequests" component={CertificationRequests}/> */}
        <Stack.Screen name="AllInstitutes" component={AllInstitutes}/>
        <Stack.Screen name="AddCourses" component={AddCourses}/>
        <Stack.Screen name="CheckDataOptionsScreen" component={CheckDataOptionsScreen}/>
        <Stack.Screen name="CheckRequest" component={CheckRequest}/>
        <Stack.Screen name="RegisteredStudentsScreen" component={RegisteredStudentsScreen}/>
        <Stack.Screen name="AddStudent" component={AddStudent} />
        {/* Main app with bottom nav */}
        {/* <Stack.Screen name="MainTabs" component={MainTabs} /> */}


      {/* Master Screens */}
      <Stack.Screen name="MasterDashboard" component={MasterDashboard}/>
      <Stack.Screen name="Attendance" component={Attendance}/>
      <Stack.Screen name="MyTrainee" component={MyTrainee}/>
      <Stack.Screen name="MySessions" component={MySessions}/>
      <Stack.Screen name="SessionRequests" component={SessionRequests}/>
      <Stack.Screen name="Result" component={Result}/>
      <Stack.Screen name="MySchedule" component={MySchedule}/>

      </Stack.Navigator>
    </NavigationContainer>
  );
}
