import React from 'react';
import Chart from 'react-apexcharts';
import { injectIntl, intlShape } from '@edx/frontend-platform/i18n';
import DroppableAssignmentFootnote from './DroppableAssignmentFootnote';
import messages from '../messages';
import { tokenColor, tokenPalette } from '../../../../utils/tokenColor';

// Split a long axis label into lines of at most `max` characters (whole words), so ApexCharts
// draws it on several lines instead of running past the chart edge.
const splitLabel = (label, max = 10) => {
  const lines = [];
  String(label || '').split(' ').forEach((word) => {
    const last = lines[lines.length - 1];
    if (last && (`${last} ${word}`).length <= max) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  });
  return lines;
};

const CustomGradeSummaryTable = ({
  intl,
  assignmentPolicies,
  setAllOfSomeAssignmentTypeIsLocked,
  footnotes,
  getFootnoteId,
}) => {
  // Process actual assignment data for footnotes
  assignmentPolicies.forEach((assignment) => {
    if (assignment.numDroppable > 0) {
      const footnoteId = getFootnoteId(assignment);
      footnotes.push({
        id: footnoteId,
        numDroppable: assignment.numDroppable,
        assignmentType: assignment.type,
      });
    }
  });

  // Transform data for ApexCharts
  const chartSeries = [
    {
      name: intl.formatMessage(messages.weight),
      data: assignmentPolicies.map(assignment => (assignment.weight * 100).toFixed(0)),
    },
    {
      name: intl.formatMessage(messages.grade),
      data: assignmentPolicies.map(assignment => (assignment.averageGrade * 100).toFixed(0)),
    },
    {
      name: intl.formatMessage(messages.weightedGrade),
      data: assignmentPolicies.map(assignment => (assignment.weightedGrade * 100).toFixed(0)),
    },
  ];

  const chartCategories = assignmentPolicies.map(assignment => splitLabel(assignment.type));

  const chartOptions = {
    chart: {
      type: 'bar',
      height: 350,
      stacked: false,
      foreColor: tokenColor('--pgn-color-text-base', '#454545'),
      toolbar: {
        show: true,
      },
      zoom: {
        enabled: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        endingShape: 'rounded',
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
    },
    xaxis: {
      categories: chartCategories,
      labels: {
        rotate: 0,
        rotateAlways: false,
        hideOverlappingLabels: false,
        trim: true,
        maxHeight: 90,
      },
      title: {
        text: intl.formatMessage(messages.assignmentType),
      },
    },
    yaxis: {
      title: {
        text: intl.formatMessage(messages.percentageAxisLabel),
      },
      labels: {
        formatter(val) {
          return `${val}%`;
        },
      },
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      x: { formatter: (val) => (Array.isArray(val) ? val.join(' ') : val) },
      y: {
        formatter(val) {
          return `${val}%`;
        },
      },
    },
    legend: {
      position: 'top',
    },
    colors: tokenPalette(3),
  };

  return (
    <>
      {/* ApexCharts Basic Column (Bar) Chart with Dynamic Data */}
      <div className="chart-container mb-4">
        <Chart
          options={chartOptions}
          series={chartSeries}
          type="bar"
          height={350}
        />
      </div>

      {footnotes && (
        <DroppableAssignmentFootnote footnotes={footnotes} />
      )}
    </>
  );
};

CustomGradeSummaryTable.propTypes = {
  intl: intlShape.isRequired,
};

export default injectIntl(CustomGradeSummaryTable);
