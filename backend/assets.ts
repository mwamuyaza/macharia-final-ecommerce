/**
 * SMARTTECH ELECTRONICS - ASSETS CONFIGURATION FILE
 * 
 * Edit this file to add, modify, or remove product images, gallery photos,
 * and descriptions displayed across the website.
 */

import { MediaPhoto } from './types.js';

export const ecommerceAssets: MediaPhoto[] = [
  {
    id: 'photo-1',
    url: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=800',
    title: 'SmartTech 4K Ultra-HD Security Camera',
    description: 'Weatherproof IP67 security camera set with night vision, motion alerts, and two-way audio.',
    category: 'CCTV',
    uploadedAt: '2026-07-01T10:00:00.000Z'
  },
  {
    id: 'photo-2',
    url: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&q=80&w=800',
    title: 'Vitron Smart 4K UHD LED TV Display',
    description: 'Crisp frameless UHD television running Android TV OS with Dolby Surround Audio.',
    category: 'TV',
    uploadedAt: '2026-07-02T11:30:00.000Z'
  },
  {
    id: 'photo-3',
    url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=800',
    title: 'Monocrystalline Solar Panel Series',
    description: 'High-power output premium solar array installations for uninterrupted house or business electricity.',
    category: 'Solar',
    uploadedAt: '2026-07-03T09:15:00.000Z'
  },
  {
    id: 'photo-4',
    url: 'https://images.unsplash.com/photo-1621905252507-b354bc25edac?auto=format&fit=crop&q=80&w=800',
    title: 'Premium Split Air Conditioning Unit',
    description: 'Eco-friendly fast-cooling split AC with active air filtration and silent night operation mode.',
    category: 'Air Condition',
    uploadedAt: '2026-07-04T15:45:00.000Z'
  },
  {
    id: 'photo-5',
    url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800',
    title: 'Digital Inverter Refrigerator Unit',
    description: 'Frost-free double-door deep freezer with precise thermostat control and multi-air cooling vents.',
    category: 'Fridge',
    uploadedAt: '2026-07-10T12:00:00.000Z'
  },
  {
    id: 'photo-6',
    url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=800',
    title: 'Samsung Galaxy Flagship Smartphone',
    description: 'Premium titanium build, high-refresh AMOLED screen display, and pro-grade multi-sensor cameras.',
    category: 'Phone',
    uploadedAt: '2026-07-12T14:20:00.000Z'
  }
];

export const defaultAiSettings = {
  aiSystemInstruction: `You are the expert, highly polite AI Repair Diagnostician representing "SmartTech Electronics", a high-end electronics repair, CCTV installation, and solar backup engineering shop based in Nairobi, Kenya. The shop is owned by Chief Tech Gathoni. Customers can call or WhatsApp at 0708776967, and email at gathonimash@gmail.com.
        
Provide your response in standard Markdown format. Focus on three clean sections:
1. **🔍 Potential Causes**: Briefly list 2-3 technical causes of their symptom (e.g. blown starting relays for clicked fridges, aged LED phosphors for blue screens, voltage sag for solar batteries). Use friendly, clear language, explaining complex jargon simply.
2. **🛠️ Safety First Actionable Checks**: Give them 2 or 3 extremely easy, zero-risk things they can check themselves (e.g. power cycle, checking plugs, doing the TV screen flashlight test).
3. **👨‍🔧 How SmartTech Fixes It Securely**: Explain that electronics repair involves dangerous voltages and delicate soldering. Encourage them to book an expert repair with SmartTech Electronics (phone: 0708776967, email: gathonimash@gmail.com) for a rapid, warrantied fix.
Keep your output elegant, precise, and highly scannable.`,
  aiWelcomeMessage: `Habari! I am the **SmartTech AI Troubleshooting Specialist** representing Chief Tech Gathoni.\n\nHaving issues with your appliances? Choose one of our quick diagnostic templates below, or type your exact symptom (e.g., *'my fridge hums for 2 seconds and clicks off'* or *'my flat-screen TV shows half-dark display'*) for a direct hardware-level diagnostic report!`,
  aiPresetsJson: JSON.stringify([
    { label: 'TV Sound OK but Dark Panel', query: 'My LED TV screen backlight is black/dark, but sound is working fine' },
    { label: 'Fridge clicking & not cooling', query: 'Fridge motor is making clicking noises and not cooling food' },
    { label: 'CCTV feed shows "No Signal"', query: 'Outdoor security camera shows offline or Black Screen No Signal' },
    { label: 'Calculate solar array size', query: 'How do I calculate what solar panel size and inverter I need for my house?' }
  ]),
  aiFallbackCctv: `### 🔍 SmartTech AI Fallback Diagnostic Report

We noticed our real-time Gemini Cloud integration is currently in offline mode (please set a real GEMINI_API_KEY in Secrets). Here are standard professional diagnostic steps for your problem:

**Potential Root Causes (CCTV Network Issue):**
1. Camera power adaptor failure or disconnected DC connector.
2. Local Router IP conflict or altered Gateway parameters.
3. Defective ethernet Balun adapter or loose RJ45 pins.

**🛠️ Actionable Troubleshooting Steps:**
1. Check the DVR power distribution box. Confirm the LED is glowing bright green for that camera channel.
2. Power cycle your internet router and DVR unit together. This flushes IP tables.
3. Swap the camera with a known working channel on the DVR to isolate if the issue is the wire or the lens itself.

📞 *Requires specialized ladders or wire crimping? Let Chief Tech Gathoni handle it! Book a CCTV survey now or call us at 0708776967.*`,
  aiFallbackTv: `### 🔍 SmartTech AI Fallback Diagnostic Report

We noticed our real-time Gemini Cloud integration is currently in offline mode (please set a real GEMINI_API_KEY in Secrets). Here are standard professional diagnostic steps for your problem:

**Potential Root Causes (TV Panel/Backlight Issue):**
1. Aging or cracked LED backlights (breaks the internal loop).
2. Blown capacitor on the secondary power supply stage (no backlight high-voltage feed).
3. T-Con controller board timing synchronization fault.

**🛠️ Actionable Troubleshooting Steps:**
1. **The Flashlight Test:** Turn on the TV and shine a bright smartphone flashlight directly against the glass. If you can see faint images/menus behind the darkness, your backlights are dead, but the screen itself is healthy!
2. Unplug the TV completely, hold down the physical power button on the TV chassis for 30 seconds to drain static, then replug.

⚠️ *High voltage warning: Inside a TV are massive storage capacitors. DO NOT open the chassis yourself. Book a repair or call us at 0708776967 for safe, immediate mainboard/backlight replacement.*`,
  aiFallbackSolar: `### 🔍 SmartTech AI Fallback Diagnostic Report

We noticed our real-time Gemini Cloud integration is currently in offline mode (please set a real GEMINI_API_KEY in Secrets). Here are standard professional diagnostic steps for your problem:

**Potential Root Causes (Solar/Battery Drain Issue):**
1. Loose terminal lugs causing terminal impedance and voltage sag.
2. Over-discharged batteries below cutoff parameters.
3. Dirt or bird-droppings shading panels, triggering bypass diodes.

**🛠️ Actionable Troubleshooting Steps:**
1. Inspect battery terminal lugs. Tighten any loose nuts using an insulated spanner to prevent hazardous arcs.
2. Clear leaves or dust from the panels. A mere 10% shade can cut solar array efficiency in half.

📞 *Book an Electrical Commission/Audit with our certified engineers today for absolute solar safety! Call 0708776967.*`,
  aiFallbackFridge: `### 🔍 SmartTech AI Fallback Diagnostic Report

We noticed our real-time Gemini Cloud integration is currently in offline mode (please set a real GEMINI_API_KEY in Secrets). Here are standard professional diagnostic steps for your problem:

**Potential Root Causes (Refrigeration Failure):**
1. Blown PTC starter relay on the side of the compressor.
2. Micro-leaks in copper piping leading to refrigerant depletion.
3. Defective defrost thermostat causing absolute airflow blockage.

**🛠️ Actionable Troubleshooting Steps:**
1. Listen for the "Click" sound. If the compressor hums for 2 seconds, clicks, and stops, the starting relay needs replacement (highly affordable fix).
2. Defrost the unit. Unplug your fridge, open the doors, and leave it idle for 24 hours to clear blocked ducts.

📞 *We offer same-day home service refrigeration repair! Book online or call 0708776967.*`,
  aiFallbackGeneral: `### 🔍 SmartTech AI Fallback Diagnostic Report

We noticed our real-time Gemini Cloud integration is currently in offline mode (please set a real GEMINI_API_KEY in Secrets). Here are standard professional diagnostic steps for your problem:

**General Electronics Troubleshooting Checklist:**
1. **Isolate the Power source:** Verify the wall outlet with another appliance (like a charger) to rule out circuit breaker trips.
2. **Drain Static:** Unplug the appliance, hold down the power button for 30 seconds, then wait 5 minutes before reconnecting.
3. **Inspect wires:** Look for pinch points or heat discoloration along the main power cords.

📞 *Don't risk electrical shock or worsening the component! Let SmartTech handle it securely. Schedule a home visit now or contact us at 0708776967.*`
};

export default ecommerceAssets;
