'use client';

import { useState } from 'react';
import { Ruler } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { SIZE_TEMPLATES, detectSizeTemplate } from '@/lib/data';

/**
 * Renders a "Size Guide" link that opens a modal showing the measurement chart
 * for the appropriate template (Adult / Kids / Numeric / Men's / Free).
 * Accepts an explicit `templateKey` or auto-detects from product.sizes.
 */
export default function SizeGuide({ sizes = [], templateKey }) {
  const [open, setOpen] = useState(false);
  const key = templateKey || detectSizeTemplate(sizes);
  const tpl = SIZE_TEMPLATES[key] || SIZE_TEMPLATES.free;
  const headers = tpl.headers || ['Size', 'Description'];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="text-xs text-maroon hover:underline inline-flex items-center gap-1 font-medium">
          <Ruler className="h-3.5 w-3.5" /> Size Guide
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon text-2xl flex items-center gap-2">
            <Ruler className="h-5 w-5" /> Size Chart
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">{tpl.label}. All measurements in inches unless noted.</p>
        </DialogHeader>
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left">
                {headers.map(h => (
                  <th key={h} className="px-3 py-2 bg-accent text-maroon font-semibold border border-border">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tpl.chart.map((row, i) => (
                <tr key={i} className="hover:bg-accent/40">
                  <td className="px-3 py-2 border border-border font-medium">{row.label}</td>
                  {key === 'free' && <td className="px-3 py-2 border border-border" colSpan={headers.length - 1}>{row.value}</td>}
                  {key === 'apparel' && <>
                    <td className="px-3 py-2 border border-border">{row.bust}</td>
                    <td className="px-3 py-2 border border-border">{row.waist}</td>
                    <td className="px-3 py-2 border border-border">{row.hip}</td>
                  </>}
                  {key === 'numeric' && <>
                    <td className="px-3 py-2 border border-border">{row.waist}</td>
                    <td className="px-3 py-2 border border-border text-muted-foreground">{row.notes}</td>
                  </>}
                  {key === 'kids' && <>
                    <td className="px-3 py-2 border border-border">{row.chest}</td>
                    <td className="px-3 py-2 border border-border">{row.height}</td>
                  </>}
                  {key === 'mens_shirt' && <>
                    <td className="px-3 py-2 border border-border">{row.chest}</td>
                    <td className="px-3 py-2 border border-border">{row.shoulder}</td>
                    <td className="px-3 py-2 border border-border">{row.length}</td>
                  </>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-xs text-muted-foreground space-y-1">
          <p><b className="text-foreground">How to measure:</b> Use a soft measuring tape, keep it snug but not tight, and measure over light clothing.</p>
          <p><b className="text-foreground">Bust:</b> around the fullest part of the chest. <b className="text-foreground">Waist:</b> at the natural waistline. <b className="text-foreground">Hip:</b> around the fullest part of the hips.</p>
          <p className="text-maroon">Not sure which size? Chat with us on WhatsApp — we'll help you choose the perfect fit.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
