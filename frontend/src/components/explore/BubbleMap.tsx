'use client';

import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { CLUSTER_COLORS } from '@/lib/constants';
import { shortenAddress, formatNumber } from '@/lib/utils';
import type { Holder, Cluster } from '@/types';

interface BubbleMapProps {
  holders: Holder[];
  clusters: Cluster[];
}

interface BubbleNode extends d3.SimulationNodeDatum {
  address: string;
  balance: number;
  percentage: number;
  label?: string;
  cluster?: string;
  radius: number;
  color: string;
  clusterIdx: number;
}

export function BubbleMap({ holders, clusters }: BubbleMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || holders.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = containerRef.current.clientWidth;
    const height = 520;

    svg.attr('width', width).attr('height', height).attr('viewBox', `0 0 ${width} ${height}`);

    // Build cluster map
    const clusterMap = new Map<string, number>();
    clusters.forEach((c, i) => {
      c.wallets.forEach((w) => clusterMap.set(w, i));
    });

    const maxPct = Math.max(...holders.map((h) => h.percentage), 1);
    const scaleFactor = Math.min(width, height) / 6;

    const nodes: BubbleNode[] = holders.slice(0, 50).map((h) => {
      const clusterIdx = clusterMap.get(h.address) ?? -1;
      return {
        address: h.address,
        balance: h.balance,
        percentage: h.percentage,
        label: h.label,
        cluster: h.cluster,
        radius: Math.max(12, Math.sqrt(h.percentage / maxPct) * scaleFactor),
        color: clusterIdx >= 0 ? CLUSTER_COLORS[clusterIdx % CLUSTER_COLORS.length] : '#4a5568',
        clusterIdx,
      };
    });

    // Force simulation
    const simulation = d3
      .forceSimulation<BubbleNode>(nodes)
      .force('charge', d3.forceManyBody().strength(-50))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<BubbleNode>().radius((d) => d.radius + 3).strength(0.8))
      .on('tick', ticked);

    const tooltip = d3.select(tooltipRef.current);

    // Create groups for each node
    const nodeGroups = svg
      .selectAll<SVGGElement, BubbleNode>('g.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer');

    // Outlined circles (Haradrim style — not filled, just border)
    nodeGroups
      .append('circle')
      .attr('r', (d) => d.radius)
      .attr('fill', (d) => `${d.color}15`)
      .attr('stroke', (d) => d.color)
      .attr('stroke-width', (d) => (d.percentage > 5 ? 2.5 : 1.5))
      .attr('stroke-opacity', 0.8);

    // Inner glow for large bubbles
    nodeGroups
      .filter((d) => d.percentage > 3)
      .append('circle')
      .attr('r', (d) => d.radius - 4)
      .attr('fill', 'none')
      .attr('stroke', (d) => d.color)
      .attr('stroke-width', 0.5)
      .attr('stroke-opacity', 0.3);

    // Percentage text inside bubble
    nodeGroups
      .filter((d) => d.radius > 20)
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.2em')
      .attr('fill', (d) => d.color)
      .attr('font-size', (d) => Math.max(9, Math.min(14, d.radius / 3.5)))
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('font-weight', 'bold')
      .text((d) => `${d.percentage.toFixed(2)}%`);

    // Address text below percentage
    nodeGroups
      .filter((d) => d.radius > 25)
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.2em')
      .attr('fill', '#8a8a9a')
      .attr('font-size', (d) => Math.max(7, Math.min(10, d.radius / 4.5)))
      .attr('font-family', "'JetBrains Mono', monospace")
      .text((d) => shortenAddress(d.address, 4));

    // Label text for known wallets
    nodeGroups
      .filter((d) => d.label && d.radius > 30)
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '2.6em')
      .attr('fill', '#4a9eff')
      .attr('font-size', 8)
      .text((d) => d.label || '');

    // Hover interactions
    nodeGroups
      .on('mouseover', function (_event, d) {
        d3.select(this).select('circle').transition().duration(150)
          .attr('stroke-width', 3).attr('stroke-opacity', 1);
        tooltip.style('opacity', '1').html(
          `<div class="text-xs space-y-1">
            <div class="font-mono font-bold" style="color:${d.color}">${shortenAddress(d.address, 8)}</div>
            ${d.label ? `<div class="text-accent-blue text-xs">${d.label}</div>` : ''}
            <div class="text-text-secondary">Balance: <span class="text-text-primary font-mono">${formatNumber(d.balance)}</span></div>
            <div class="text-text-secondary">Share: <span class="text-text-primary font-mono">${d.percentage.toFixed(2)}%</span></div>
            ${d.cluster ? `<div class="text-text-secondary">Cluster: <span style="color:${d.color}">${d.cluster}</span></div>` : ''}
          </div>`,
        );
      })
      .on('mousemove', (event) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        tooltip
          .style('left', `${event.clientX - rect.left + 14}px`)
          .style('top', `${event.clientY - rect.top - 14}px`);
      })
      .on('mouseout', function () {
        const node = d3.select(this);
        const d = node.datum() as BubbleNode;
        node.select('circle').transition().duration(150)
          .attr('stroke-width', d.percentage > 5 ? 2.5 : 1.5).attr('stroke-opacity', 0.8);
        tooltip.style('opacity', '0');
      });

    function ticked() {
      nodeGroups.attr('transform', (d) => {
        const x = Math.max(d.radius, Math.min(width - d.radius, d.x || 0));
        const y = Math.max(d.radius, Math.min(height - d.radius, d.y || 0));
        return `translate(${x},${y})`;
      });
    }

    return () => { simulation.stop(); };
  }, [holders, clusters]);

  return (
    <div ref={containerRef} className="relative w-full">
      <svg
        ref={svgRef}
        className="w-full"
        style={{ minHeight: 520, background: '#0a0a0c', borderRadius: 8, border: '1px solid #2a2a3e' }}
      />
      <div
        ref={tooltipRef}
        className="absolute pointer-events-none bg-bg-secondary/95 border border-border rounded-lg px-3 py-2 opacity-0 transition-opacity z-20 backdrop-blur-sm"
        style={{ maxWidth: 240 }}
      />

      {/* Common Funders — bottom left overlay */}
      {clusters.length > 0 && (
        <div className="absolute bottom-3 left-3 bg-bg-primary/90 border border-border rounded-lg px-3 py-2 backdrop-blur-sm max-w-[240px]">
          <p className="text-[10px] font-mono text-text-secondary uppercase tracking-widest mb-2">Common Funders</p>
          <div className="space-y-1.5">
            {clusters.slice(0, 5).map((cluster, i) => (
              <div key={cluster.id} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }} />
                <span className="font-mono text-[10px] text-text-primary">
                  {cluster.fundingSource ? shortenAddress(cluster.fundingSource, 4) : cluster.label || `Cluster ${i + 1}`}
                </span>
                <span className="text-[10px] text-text-secondary ml-auto">
                  {cluster.wallets.length} holders ({cluster.totalPercentage.toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
