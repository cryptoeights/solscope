'use client';

import { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { shortenAddress, formatNumber } from '@/lib/utils';
import type { TransactionFlow } from '@/types';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';

interface FlowDiagramProps {
  flows: TransactionFlow[];
}

const TYPE_COLORS: Record<string, string> = {
  transfer: '#4a9eff',
  swap: '#00d4aa',
  stake: '#f0b429',
  mint: '#a855f7',
};

interface SNode {
  id: string;
  name: string;
}

interface SLink {
  source: string;
  target: string;
  value: number;
  type: string;
}

export function FlowDiagram({ flows }: FlowDiagramProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    content: string;
  }>({ visible: false, x: 0, y: 0, content: '' });

  const sorted = [...flows].sort((a, b) => b.amount - a.amount).slice(0, 15);

  useEffect(() => {
    if (sorted.length === 0 || !svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = Math.max(300, sorted.length * 28);

    // Build unique node list
    const nodeSet = new Set<string>();
    sorted.forEach((f) => {
      nodeSet.add(f.from);
      nodeSet.add(f.to);
    });
    const nodes: SNode[] = Array.from(nodeSet).map((addr) => ({ id: addr, name: addr }));

    // Aggregate links by source+target — filter out self-links
    const linkMap = new Map<string, SLink>();
    sorted.forEach((f) => {
      if (f.from === f.to) return; // skip self-links
      const key = `${f.from}->${f.to}`;
      const existing = linkMap.get(key);
      if (existing) {
        existing.value += f.amount;
      } else {
        linkMap.set(key, {
          source: f.from,
          target: f.to,
          value: Math.max(f.amount, 0.001), // sankey needs positive values
          type: f.type,
        });
      }
    });
    const links: SLink[] = Array.from(linkMap.values());

    if (links.length === 0 || nodes.length < 2) return;

    // Clear previous render
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.attr('width', width).attr('height', height);

    const margin = { top: 10, right: 10, bottom: 10, left: 10 };

    const sankeyGenerator = sankey<SNode, SLink>()
      .nodeId((d: any) => d.id)
      .nodeWidth(14)
      .nodePadding(12)
      .extent([
        [margin.left, margin.top],
        [width - margin.right, height - margin.bottom],
      ]);

    let graph;
    try {
      graph = sankeyGenerator({
        nodes: nodes.map((d) => ({ ...d })),
        links: links.map((d) => ({ ...d })),
      });
    } catch {
      // Fallback if sankey fails (e.g. circular links)
      svg.append('text')
        .attr('x', width / 2).attr('y', height / 2)
        .attr('text-anchor', 'middle').attr('fill', '#8a8a9a').attr('font-size', 12)
        .text('Unable to render Sankey diagram for this data');
      return;
    }

    // Draw links
    const linkGroup = svg
      .append('g')
      .attr('fill', 'none')
      .selectAll('path')
      .data(graph.links)
      .join('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', (d: any) => {
        const color = TYPE_COLORS[d.type] || '#8a8a9a';
        return color;
      })
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', (d: any) => Math.max(1, d.width))
      .style('cursor', 'pointer');

    linkGroup
      .on('mouseenter', function (event: MouseEvent, d: any) {
        d3.select(this).attr('stroke-opacity', 0.7);
        const sourceNode = d.source as any;
        const targetNode = d.target as any;
        const rect = container.getBoundingClientRect();
        setTooltip({
          visible: true,
          x: event.clientX - rect.left,
          y: event.clientY - rect.top - 10,
          content: `${shortenAddress(sourceNode.name, 4)} → ${shortenAddress(targetNode.name, 4)}: ${formatNumber(d.value)}`,
        });
      })
      .on('mousemove', function (event: MouseEvent) {
        const rect = container.getBoundingClientRect();
        setTooltip((prev) => ({
          ...prev,
          x: event.clientX - rect.left,
          y: event.clientY - rect.top - 10,
        }));
      })
      .on('mouseleave', function () {
        d3.select(this).attr('stroke-opacity', 0.4);
        setTooltip((prev) => ({ ...prev, visible: false }));
      });

    // Draw nodes
    svg
      .append('g')
      .selectAll('rect')
      .data(graph.nodes)
      .join('rect')
      .attr('x', (d: any) => d.x0)
      .attr('y', (d: any) => d.y0)
      .attr('height', (d: any) => Math.max(1, d.y1 - d.y0))
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('fill', '#e0e0e0')
      .attr('rx', 2)
      .attr('opacity', 0.85);

    // Draw node labels
    svg
      .append('g')
      .selectAll('text')
      .data(graph.nodes)
      .join('text')
      .attr('x', (d: any) => (d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6))
      .attr('y', (d: any) => (d.y1 + d.y0) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d: any) => (d.x0 < width / 2 ? 'start' : 'end'))
      .attr('fill', '#a0a0b0')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text((d: any) => shortenAddress(d.name, 4));
  }, [sorted]);

  if (sorted.length === 0) {
    return (
      <Card title="Transaction Flows">
        <div className="flex items-center justify-center h-48 text-text-secondary text-sm">
          No transaction flows available
        </div>
      </Card>
    );
  }

  return (
    <Card title="Transaction Flows">
      <div ref={containerRef} className="relative" style={{ minHeight: 300 }}>
        <svg ref={svgRef} className="w-full" />
        {tooltip.visible && (
          <div
            className="absolute z-10 pointer-events-none px-2.5 py-1.5 rounded text-xs font-mono whitespace-nowrap"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: 'translate(-50%, -100%)',
              backgroundColor: '#1a1a2e',
              border: '1px solid #2a2a3e',
              color: '#e0e0e0',
            }}
          >
            {tooltip.content}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-border flex flex-wrap gap-3">
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5 text-xs text-text-secondary">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
            <span className="capitalize">{type}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
