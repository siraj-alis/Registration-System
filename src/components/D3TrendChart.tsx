/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { TrendingUp, Info, Calendar, Users, Award } from 'lucide-react';
import { Student, Course, Grade } from '../types';

interface D3TrendChartProps {
  students: Student[];
  courses: Course[];
  grades: Grade[];
}

export interface SemesterDataPoint {
  semester: string;
  shortName: string;
  enrollment: number;
  avgGpa: number;
}

export default function D3TrendChart({ students, courses, grades }: D3TrendChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 320 });
  const [hoveredPoint, setHoveredPoint] = useState<SemesterDataPoint | null>(null);

  // Measure and handle responsive resize
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 300),
          height: 280
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Compute stats across current and previous 2 semesters
  const dataPoints = useMemo<SemesterDataPoint[]>(() => {
    const semesters = [
      { full: '1st Sem 2024-2025', short: '1st Sem 24-25' },
      { full: '2nd Sem 2024-2025', short: '2nd Sem 24-25' },
      { full: '1st Sem 2025-2026', short: '1st Sem 25-26' }
    ];

    return semesters.map(sem => {
      const semGrades = grades.filter(g => g.semester === sem.full);
      const uniqueStudents = Array.from(new Set(semGrades.map(g => g.studentId)));
      const enrollmentCount = uniqueStudents.length;

      let totalStudentGpaSum = 0;
      let studentsWithGpaCount = 0;

      uniqueStudents.forEach(stuId => {
        const studentGrades = semGrades.filter(g => g.studentId === stuId);
        
        let weightedSum = 0;
        let totalUnits = 0;
        
        studentGrades.forEach(g => {
          const course = courses.find(c => c.code === g.courseCode);
          const units = course ? course.units : 3;
          let score4 = 0;
          const eq = typeof g.equivalent === 'string' ? parseFloat(g.equivalent) : g.equivalent;
          
          if (eq === 1.0) score4 = 4.0;
          else if (eq === 1.25) score4 = 3.75;
          else if (eq === 1.5) score4 = 3.5;
          else if (eq === 1.75) score4 = 3.25;
          else if (eq === 2.0) score4 = 3.0;
          else if (eq === 2.25) score4 = 2.75;
          else if (eq === 2.5) score4 = 2.5;
          else if (eq === 2.75) score4 = 2.25;
          else if (eq === 3.0) score4 = 2.0;
          
          weightedSum += (score4 * units);
          totalUnits += units;
        });

        if (totalUnits > 0) {
          const studentSemGpa = weightedSum / totalUnits;
          totalStudentGpaSum += studentSemGpa;
          studentsWithGpaCount++;
        }
      });

      const avgGpa = studentsWithGpaCount > 0 ? totalStudentGpaSum / studentsWithGpaCount : 0.0;

      return {
        semester: sem.full,
        shortName: sem.short,
        enrollment: enrollmentCount,
        avgGpa: parseFloat(avgGpa.toFixed(2))
      };
    });
  }, [grades, courses]);

  // Redraw D3 Chart
  useEffect(() => {
    if (!svgRef.current || dataPoints.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const margin = { top: 40, right: 65, bottom: 40, left: 65 };

    // Scales
    const xScale = d3.scalePoint()
      .domain(dataPoints.map(d => d.shortName))
      .range([margin.left, width - margin.right])
      .padding(0.4);

    // Left scale (GPA: 0.0 to 4.0)
    const yScaleLeft = d3.scaleLinear()
      .domain([0, 4.0])
      .range([height - margin.bottom, margin.top]);

    // Right scale (Enrollment: 0 to Max + padding)
    const maxEnroll = Math.max(...dataPoints.map(d => d.enrollment));
    const yScaleRight = d3.scaleLinear()
      .domain([0, Math.max(maxEnroll + 2, 8)])
      .range([height - margin.bottom, margin.top]);

    // Gridlines (horizontal based on left scale)
    const yGrid = d3.axisLeft(yScaleLeft)
      .tickSize(- (width - margin.left - margin.right))
      .tickFormat(() => '')
      .ticks(4);

    svg.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(${margin.left},0)`)
      .style('stroke', '#F1F5F9')
      .style('stroke-opacity', '0.8')
      .style('stroke-dasharray', '4,4')
      .call(yGrid);

    // Axes
    const xAxis = d3.axisBottom(xScale);
    const yAxisLeft = d3.axisLeft(yScaleLeft)
      .ticks(5)
      .tickFormat(d => `${parseFloat(d.toString()).toFixed(1)}`);
    const yAxisRight = d3.axisRight(yScaleRight)
      .ticks(5)
      .tickFormat(d => `${Math.round(parseFloat(d.toString()))}`);

    // Append X Axis
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(xAxis)
      .style('color', '#94A3B8')
      .selectAll('text')
      .style('font-family', 'Inter, sans-serif')
      .style('font-size', '10px')
      .style('font-weight', '600')
      .style('fill', '#64748B')
      .attr('dy', '1em');

    // Append Left Y Axis (GPA)
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(yAxisLeft)
      .style('color', '#E2E8F0')
      .selectAll('text')
      .style('font-family', 'JetBrains Mono, monospace')
      .style('font-size', '10px')
      .style('fill', '#C8973A')
      .style('font-weight', '600');

    // Append Right Y Axis (Enrollment)
    svg.append('g')
      .attr('transform', `translate(${width - margin.right},0)`)
      .call(yAxisRight)
      .style('color', '#E2E8F0')
      .selectAll('text')
      .style('font-family', 'JetBrains Mono, monospace')
      .style('font-size', '10px')
      .style('fill', '#1E3A5F')
      .style('font-weight', '600');

    // GPA Label (Y-Left)
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', margin.left - 50)
      .attr('x', - (height / 2))
      .attr('dy', '1em')
      .style('text-anchor', 'middle')
      .style('font-family', 'Inter, sans-serif')
      .style('font-size', '9px')
      .style('font-weight', 'bold')
      .style('fill', '#C8973A')
      .style('letter-spacing', '0.5px')
      .text('AVERAGE GPA');

    // Enrollment Label (Y-Right)
    svg.append('text')
      .attr('transform', 'rotate(90)')
      .attr('y', - (width - margin.right + 45))
      .attr('x', (height / 2))
      .attr('dy', '1em')
      .style('text-anchor', 'middle')
      .style('font-family', 'Inter, sans-serif')
      .style('font-size', '9px')
      .style('font-weight', 'bold')
      .style('fill', '#1E3A5F')
      .style('letter-spacing', '0.5px')
      .text('ACTIVE ENROLLMENT');

    // Line Creators
    const lineGpa = d3.line<SemesterDataPoint>()
      .x(d => xScale(d.shortName)!)
      .y(d => yScaleLeft(d.avgGpa)!)
      .curve(d3.curveMonotoneX);

    const lineEnroll = d3.line<SemesterDataPoint>()
      .x(d => xScale(d.shortName)!)
      .y(d => yScaleRight(d.enrollment)!)
      .curve(d3.curveMonotoneX);

    // Draw lines
    svg.append('path')
      .datum(dataPoints)
      .attr('fill', 'none')
      .attr('stroke', '#C8973A')
      .attr('stroke-width', 3.5)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('d', lineGpa);

    svg.append('path')
      .datum(dataPoints)
      .attr('fill', 'none')
      .attr('stroke', '#1E3A5F')
      .attr('stroke-width', 3.5)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('d', lineEnroll);

    // Add interactivity hover guides
    dataPoints.forEach((d) => {
      const xPos = xScale(d.shortName)!;

      // Group for interaction hit zones
      const hoverGroup = svg.append('g')
        .attr('class', 'hover-zone')
        .style('cursor', 'pointer')
        .on('mouseover', () => {
          setHoveredPoint(d);
        })
        .on('mouseout', () => {
          setHoveredPoint(null);
        });

      // Hover vertical guide line
      hoverGroup.append('line')
        .attr('x1', xPos)
        .attr('x2', xPos)
        .attr('y1', margin.top)
        .attr('y2', height - margin.bottom)
        .style('stroke', '#94A3B8')
        .style('stroke-dasharray', '2,2')
        .style('stroke-width', '1')
        .style('opacity', hoveredPoint?.shortName === d.shortName ? 0.7 : 0);

      // Gold Dot (GPA)
      hoverGroup.append('circle')
        .attr('cx', xPos)
        .attr('cy', yScaleLeft(d.avgGpa)!)
        .attr('r', hoveredPoint?.shortName === d.shortName ? 7 : 5)
        .attr('fill', '#C8973A')
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 2);

      // Navy Dot (Enrollment)
      hoverGroup.append('circle')
        .attr('cx', xPos)
        .attr('cy', yScaleRight(d.enrollment)!)
        .attr('r', hoveredPoint?.shortName === d.shortName ? 7 : 5)
        .attr('fill', '#1E3A5F')
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 2);

      // Value label for GPA
      hoverGroup.append('text')
        .attr('x', xPos)
        .attr('y', yScaleLeft(d.avgGpa)! - 12)
        .attr('text-anchor', 'middle')
        .style('font-family', 'JetBrains Mono, monospace')
        .style('font-size', '10px')
        .style('font-weight', 'bold')
        .style('fill', '#C8973A')
        .text(d.avgGpa.toFixed(2));

      // Value label for Enrollment
      hoverGroup.append('text')
        .attr('x', xPos)
        .attr('y', yScaleRight(d.enrollment)! - 12)
        .attr('text-anchor', 'middle')
        .style('font-family', 'JetBrains Mono, monospace')
        .style('font-size', '10px')
        .style('font-weight', 'bold')
        .style('fill', '#1E3A5F')
        .text(d.enrollment);

      // Broad transparent vertical bar for easy hovering
      hoverGroup.append('rect')
        .attr('x', xPos - 25)
        .attr('y', margin.top)
        .attr('width', 50)
        .attr('height', height - margin.top - margin.bottom)
        .style('fill', 'transparent');
    });

  }, [dimensions, dataPoints, hoveredPoint]);

  // Overall statistics summaries
  const statsSummary = useMemo(() => {
    if (dataPoints.length < 2) return null;
    const firstPoint = dataPoints[0];
    const lastPoint = dataPoints[dataPoints.length - 1];

    const gpaChange = lastPoint.avgGpa - firstPoint.avgGpa;
    const enrollChange = lastPoint.enrollment - firstPoint.enrollment;

    return {
      avgGpa: lastPoint.avgGpa,
      gpaChange: gpaChange,
      enrollment: lastPoint.enrollment,
      enrollmentChange: enrollChange
    };
  }, [dataPoints]);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-6">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-serif font-bold text-primary flex items-center gap-2">
            <span>Academic Performance & Enrollment Trends</span>
            <span className="text-[10px] bg-amber-50 text-amber-700 font-sans border border-amber-200 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
              D3 Live Engine
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Historical correlation comparing student average GPA performance vs active course enrollment volume
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-[#C8973A]">
            <span className="w-3 h-3 rounded-full bg-[#C8973A] inline-block" />
            <span>Avg GPA (4.0 Scale)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#1E3A5F]">
            <span className="w-3 h-3 rounded-full bg-[#1E3A5F] inline-block" />
            <span>Active Enrollment</span>
          </div>
        </div>
      </div>

      {/* Numerical Stats Banner */}
      {statsSummary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-100 p-4 rounded-lg">
          
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-50 rounded text-[#C8973A]">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Current Avg GPA</span>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg font-extrabold text-slate-800">{statsSummary.avgGpa.toFixed(2)}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                  statsSummary.gpaChange >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                  <TrendingUp className="w-2.5 h-2.5" />
                  <span>{statsSummary.gpaChange >= 0 ? '+' : ''}{statsSummary.gpaChange.toFixed(2)}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 rounded text-primary">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Current Enrollment Count</span>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg font-extrabold text-slate-800">{statsSummary.enrollment}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                  statsSummary.enrollmentChange >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                  <TrendingUp className="w-2.5 h-2.5" />
                  <span>{statsSummary.enrollmentChange >= 0 ? '+' : ''}{statsSummary.enrollmentChange}</span>
                </span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SVG Container and dynamic tooltip wrapper */}
      <div className="relative" ref={containerRef}>
        <svg 
          ref={svgRef} 
          width={dimensions.width} 
          height={dimensions.height}
          className="mx-auto block"
        />

        {/* Hover Information overlay card */}
        {hoveredPoint && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-[#1E3A5F] text-white p-2.5 rounded-lg shadow-xl border border-white/10 text-xs flex flex-col items-center pointer-events-none transition-all duration-150">
            <div className="flex items-center gap-1.5 font-bold border-b border-white/10 pb-1 mb-1 w-full justify-center">
              <Calendar className="w-3.5 h-3.5 text-secondary" />
              <span className="font-serif">{hoveredPoint.semester}</span>
            </div>
            <div className="flex justify-between gap-4 w-full">
              <span className="text-[10px] text-slate-300">Avg GPA:</span>
              <span className="font-mono font-bold text-secondary">{hoveredPoint.avgGpa.toFixed(2)} / 4.0</span>
            </div>
            <div className="flex justify-between gap-4 w-full">
              <span className="text-[10px] text-slate-300">Enrollment:</span>
              <span className="font-mono font-bold">{hoveredPoint.enrollment} Students</span>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Guidance Footer */}
      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 p-2 rounded justify-center">
        <Info className="w-3.5 h-3.5 text-slate-400" />
        <span>Hover cursor over graph points for detailed semester indices</span>
      </div>

    </div>
  );
}
