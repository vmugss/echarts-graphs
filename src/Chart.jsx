import ReactECharts from "echarts-for-react";
import { useRef, useState, useEffect } from "react";

const MAX_POINTS = 60;

// To generate initial dummy data

const generateInitialData = (category) => {
  const now = new Date();
  return Array.from({ length: MAX_POINTS }, (_, i) => {
    const timestamp = new Date(now.getTime() - (MAX_POINTS - i) * 1000);
    const timeStr = timestamp.toLocaleTimeString('en-GB'); // hh:mm:ss
    const start = Math.floor(100 + Math.random() * 10);
    const end = Math.floor(150 + Math.random() * 10);
    return { time: ( category ? timeStr : timestamp), start, end };
  });
};

const Chart = (props) => {
  // Bar
  const [data, setData] = useState(generateInitialData(props.type === "category"));
  const intervalRef = useRef(null);
  const [chartWidth, setChartWidth] = useState(0);
  const chartRef = useRef(null);
  const continuous = true;

  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      const width = chartRef.current?.getEchartsInstance()?.getWidth?.();
      setChartWidth(width || 0);
    });
    const dom = chartRef.current?.getEchartsInstance()?.getDom?.();
    if (dom) resizeObserver.observe(dom);
    return () => resizeObserver.disconnect();
  }, []);

  // Generate dummy data

  useEffect(() => {
    let counter = 0;

    intervalRef.current = setInterval(() => {
      const now = new Date();
      const timestamp = now.getTime();
      const timeStr = now.toLocaleTimeString('en-GB');

      // Spike every 20 seconds
      const shouldSpike = counter % 20 === 0;

      const start = Math.floor(100 + Math.random() * 10);
      const end = shouldSpike
        ? Math.floor(180 + Math.random() * 20) // Spike range
        : Math.floor(150 + Math.random() * 10);

      setData(prev => {
        const newData = [...prev, { time: (props.type === "category")? timeStr : timestamp, start, end }];
        return newData.length > MAX_POINTS ? newData.slice(-MAX_POINTS) : newData;
      });

      counter++;
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, []);

  const getCandlesticksCategory = () => {
    const xLabels = (continuous ? data.map((d) => d.time) : (Array.from({ length: data.length }, (_, i) => i)));
    const starts = data.map((d) => d.start);
    const heights = data.map((d) => d.end - d.start);
    const means = data.map((d) => (d.start + d.end) / 2);

    return {
      // animation: true,
      // animationDuration: 1000, 
      // animationEasing: "sinusoidalInOut", 
      animationDurationUpdate: 1000, 
      animationEasingUpdate: "linear", 
      // animationDelay: 0, 
      // animationDelayUpdate: 0, 
      // clip: true,
      xAxis: {
        type: "category",
        data: xLabels,
        boundaryGap: true,
        axisLabel: {
          color: "#fff",
          interval: 9,
          formatter: (_, index) => {
            const secondsAgo = data.length - index; // assuming 1 second interval
            return `${secondsAgo} sec`;
          },
        },
        splitLine: {
          show: true,
          lineStyle: { color: "#444" },
        },
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 200,
        // scale: true,
        axisLabel: { color: "#fff" },
        splitLine: {
          show: true,
          lineStyle: { color: "#444" },
        },
      },
      grid: {
        left: "4%",
        right: "5%",
        bottom: "10%",
        top: "10%",
      },
      tooltip: {
        trigger: 'axis',
        formatter: params => {
          const index = params[0].dataIndex;
          const d = data[index];
          return  `Time: ${d.time}<br/>
            Min: ${d.start}<br/>
            Max: ${d.end}<br/>
            Mean: ${((d.start + d.end) / 2).toFixed(2)}`;
        },
        axisPointer: {
          type: 'shadow'
        },
        backgroundColor: '#333',
        textStyle: {
          color: '#fff'
        }
      },
      series: [
        {
          name: "Start (Invisible)",
          type: "bar",
          stack: "total",
          data: starts,
          itemStyle: { color: "transparent" },
          // universalTransition: true
        },
        {
          name: "Range",
          type: "bar",
          stack: "total",
          data: heights,
          itemStyle: { color: "#4E5BA6" },
          animation: true
          // universalTransition: true
        },
        {
          name: "Mean",
          type: "line",
          data: means,
          smooth: true,
          showSymbol: true,
          lineStyle: {
            color: "#FF5722",
            width: 2,
          },
          itemStyle: { color: "#FF5722" },
          // universalTransition: true,
          // animationDuration: 1000,
        },
      ],
    };
  };

  const getCandlesticksTime = () => {
    const times = data.map(d => d.time);
    const starts = data.map(d => d.start);
    const heights = data.map(d => d.end - d.start);
    const means = data.map(d => (d.start + d.end) / 2);

    return {
      animationDurationUpdate: 800,
      animationEasingUpdate: "linear",

      tooltip: {
        trigger: "axis",
        formatter: params => {
          const i = params[0].dataIndex;
          const d = data[i];
          return `
            Time: ${d.time.toLocaleTimeString("en-GB")}<br/>
            Min: ${d.start}<br/>
            Max: ${d.end}<br/>
            Mean: ${( (d.start + d.end) / 2 ).toFixed(2)}
          `;
        },
        backgroundColor: "#333",
        textStyle: { color: "#fff" }
      },

      xAxis: {
        type: "time",
        axisLabel: {
          color: "#fff",
          formatter: value => {
            const t = new Date(value);
            return t.toLocaleTimeString("en-GB");
          }
        },
        splitLine: { show: false }
      },

      yAxis: {
        min: 0,
        max: 200,
        axisLabel: { color: "#fff" },
        splitLine: {
          show: true,
          lineStyle: { color: "#444" }
        }
      },

      grid: { left: "5%", right: "5%", top: "10%", bottom: "10%" },

      series: [
        {
          name: "Start",
          type: "bar",
          stack: "range",
          data: times.map((t, i) => [t, starts[i]]),
          itemStyle: { color: "transparent" }
        },
        {
          name: "Range",
          type: "bar",
          stack: "range",
          data: times.map((t, i) => [t, heights[i]]),
          itemStyle: { color: "#4E5BA6" }
        },
        {
          name: "Mean",
          type: "line",
          data: times.map((t, i) => [t, means[i]]),
          smooth: true,
          showSymbol: false,
          lineStyle: { color: "#FF5722", width: 2 },
          itemStyle: { color: "#FF5722" }
        }
      ]
    };
  };

   return (
    <>  
        <div style={{width: '100%'}}>
            <ReactECharts
            option={props.type === "category" ? getCandlesticksCategory() : getCandlesticksTime()}
            style={{
                height: 300,
                width: "100%",
                background: "#161A2E",
                marginBottom: "5px",
            }}
            ref={chartRef}
            notMerge={true}
            lazyUpdate={!continuous}
            />
        </div>
    </>
   );
};

export default Chart;
