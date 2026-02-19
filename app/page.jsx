"use client";

import { useEffect, useState } from "react";
import Papa from "papaparse";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line
} from "recharts";

export default function Page() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    fetch("marvel.csv")
      .then((res) => res.text())
      .then((csvText) => {
        const parsed = Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true
        });

        const enriched = parsed.data.map((m) => {
          const budget = Number(m.Budget);
          const worldwide = Number(m.Worldwide);

          return {
            ...m,
            profit: worldwide - budget,
            roi: budget > 0 ? (worldwide - budget) / budget : 0
          };
        });

        console.log(enriched[0]);


        setMovies(enriched);
      });
  }, []);

  if (!movies.length) {
    return <div className="p-8">Loading dashboard...</div>;
  }

  const totalRevenue = movies.reduce((sum, m) => sum + m.Worldwide, 0);
  const avgROI =
    movies.reduce((sum, m) => sum + m.roi, 0) / movies.length;

  const highestGrossing = movies.reduce((prev, current) =>
    prev.Worldwide > current.Worldwide ? prev : current
  );

  const formatMoney = (num) =>
    `$${(num / 1_000_000).toFixed(0)}M`;

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-3xl font-bold">
        Marvel Movies Financial Dashboard
      </h1>

      {/* KPI Section */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="p-4 shadow rounded">
          <p>Total Worldwide Revenue</p>
          <h2 className="text-xl font-bold">
            {formatMoney(totalRevenue)}
          </h2>
        </div>

        <div className="p-4 shadow rounded">
          <p>Average ROI</p>
          <h2 className="text-xl font-bold">
            {avgROI.toFixed(2)}
          </h2>
        </div>

        <div className="p-4 shadow rounded">
          <p>Highest Grossing Film</p>
          <h2 className="text-xl font-bold">
            {highestGrossing.Title}
          </h2>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">

        <div className="h-80">
          <h3 className="font-semibold mb-2">
            Budget vs Worldwide Revenue
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid />
              <XAxis dataKey="Budget" />
              <YAxis dataKey="Worldwide" />
              <Tooltip />
              <Scatter data={movies} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="h-80">
          <h3 className="font-semibold mb-2">
            North America vs International Revenue
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid />
              <XAxis dataKey="NorthAmerica" />
              <YAxis dataKey="OtherTerritories" />
              <Tooltip />
              <Scatter data={movies} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="h-80">
          <h3 className="font-semibold mb-2">
            Top Profitable Films
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...movies].sort((a, b) => b.profit - a.profit)}
            >
              <CartesianGrid />
              <XAxis dataKey="Title" hide />
              <YAxis />
              <Tooltip />
              <Bar dataKey="profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="h-80">
          <h3 className="font-semibold mb-2">
            ROI Trend
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={movies}>
              <CartesianGrid />
              <XAxis dataKey="Title" hide />
              <YAxis />
              <Tooltip />
              <Line dataKey="roi" />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}
