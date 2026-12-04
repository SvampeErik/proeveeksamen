
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

import { Bar } from 'react-chartjs-2';
import './App.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const data = {
    labels: ['Januar', 'Februar', 'Marts', 'April'],
    datasets: [
      {
        label: 'Indtægter',
        data: [15000, 18000, 16000, 20000],
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
      },
      {
        label: 'Udgifter',
        data: [10000, 12000, 14000, 11000],
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Indtægter og udgifter',
      },
    },
  };

  return (
    <div>
      <h1>Min budgetoversigt</h1>
      <Bar data={data} options={options} />
    </div>
  );
}

export default App;
