import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface DTNode {
  name: string;
  children?: DTNode[];
  properties?: { [key: string]: any };
}

interface DTVisualizerProps {
  dtContent: string;
}

const parseDT = (content: string): DTNode => {
  // Simple parser for demonstration - parse basic structure
  const root: DTNode = { name: '/', children: [] };
  if (!content) return root;

  // Basic parsing: split by ; and look for { }
  const lines = content.split('\n').map(l => l.trim()).filter(l => l);
  let currentNode: DTNode = root;
  let stack: DTNode[] = [root];
  let indentLevel = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('//') || trimmed.startsWith('/*')) continue; // Skip comments

    if (trimmed.includes('{')) {
      const name = trimmed.split('{')[0].trim().split('@')[0].trim(); // Remove address
      const node: DTNode = { name, children: [] };
      currentNode.children!.push(node);
      stack.push(currentNode);
      currentNode = node;
    } else if (trimmed.includes('}')) {
      if (stack.length > 1) {
        currentNode = stack.pop()!;
      }
    } else if (trimmed.includes('=')) {
      // Property, skip for now
    }
  }

  return root;
};

const DTVisualizer: React.FC<DTVisualizerProps> = ({ dtContent }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!dtContent || !svgRef.current) return;

    const data = parseDT(dtContent);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 800;
    const height = 600;

    const treeLayout = d3.tree<DTNode>().size([height, width - 160]);

    const root = d3.hierarchy(data);
    treeLayout(root);

    const g = svg.append('g').attr('transform', 'translate(80,0)');

    g.selectAll('.link')
      .data(root.links())
      .enter().append('line')
      .attr('class', 'link')
      .attr('stroke', '#ccc')
      .attr('stroke-width', 2)
      .attr('x1', d => d.source.x!)
      .attr('y1', d => d.source.y!)
      .attr('x2', d => d.target.x!)
      .attr('y2', d => d.target.y!);

    const node = g.selectAll('.node')
      .data(root.descendants())
      .enter().append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    node.append('circle')
      .attr('r', 10)
      .attr('fill', '#fff')
      .attr('stroke', '#000');

    node.append('text')
      .attr('dy', '.35em')
      .attr('x', d => d.children ? -13 : 13)
      .style('text-anchor', d => d.children ? 'end' : 'start')
      .text(d => d.data.name);

  }, [dtContent]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Device Tree Visualization</h2>
      <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
        <svg ref={svgRef} width={800} height={600} className="w-full h-auto"></svg>
      </div>
    </div>
  );
};

export default DTVisualizer;