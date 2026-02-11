import { createBrowserRouter } from "react-router-dom";
import AppLayout from "@/layouts/AppLayout";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Map3D from "@/pages/Map3D";
import MiningData from "@/pages/data/Mining";
import PopulationData from "@/pages/data/Population";
import HealthcareData from "@/pages/data/Healthcare";
import PoliticsData from "@/pages/data/Politics";
import InfrastructureData from "@/pages/data/Infrastructure";
import AgricultureData from "@/pages/data/Agriculture";
import EnergyData from "@/pages/data/Energy";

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
    path: "/data/mining",
    element: <MiningData />,
  },
  {
    path: "/data/population",
    element: <PopulationData />,
  },
  {
    path: "/data/healthcare",
    element: <HealthcareData />,
  },
  {
    path: "/data/politics",
    element: <PoliticsData />,
  },
  {
    path: "/data/infrastructure",
    element: <InfrastructureData />,
  },
  {
    path: "/data/agriculture",
    element: <AgricultureData />,
  },
  {
    path: "/data/energy",
    element: <EnergyData />,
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
