import { createBrowserRouter } from "react-router-dom";
import AppLayout from "@/layouts/AppLayout";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Map3D from "@/pages/Map3D";
import ElectoralData from "@/pages/data/Electoral";
import EconomicData from "@/pages/data/Economic";
import PoliticalData from "@/pages/data/Political";
import { DataLayoutWrapper } from "@/components/domain";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/map",
    element: <Map3D />,
  },
  {
    path: "/data",
    element: <DataLayoutWrapper />,
    children: [
      {
        path: "electoral",
        element: <ElectoralData />,
      },
      {
        path: "economic",
        element: <EconomicData />,
      },
      {
        path: "political",
        element: <PoliticalData />,
      },
    ],
  },
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
    ],
  },
]);
