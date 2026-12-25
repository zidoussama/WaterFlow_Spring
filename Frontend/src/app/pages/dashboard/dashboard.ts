import { Component } from '@angular/core';

interface Metric {
  label: string;
  value: string;
  detail: string;
  icon: string;
  accent: string;
  alert?: boolean;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly metrics: Metric[] = [
    { label: 'Total Reservoirs', value: '6', detail: 'Across the network', icon: 'reservoir', accent: 'blue' },
    { label: 'Total Capacity', value: '16.6M', detail: 'Combined storage', icon: 'capacity', accent: 'blue' },
    { label: 'Available Water', value: '10.49M', detail: '63% of total capacity', icon: 'drop', accent: 'cyan' },
    { label: 'Allocated Water', value: '7.15M', detail: '68% of available water', icon: 'allocation', accent: 'indigo' },
    { label: 'Agricultural Regions', value: '5', detail: 'Managed regions', icon: 'map', accent: 'green' },
    { label: 'Critical Reservoirs', value: '1', detail: 'Requires attention', icon: 'warning', accent: 'red', alert: true },
  ];

  protected readonly reservoirs = [
    { name: 'Pine Valley', level: 84, color: 'cyan' },
    { name: 'Lake Meridian', level: 72, color: 'cyan' },
    { name: 'Westbrook', level: 58, color: 'blue' },
    { name: 'Cedar Ridge', level: 43, color: 'orange' },
    { name: 'Clearwater', level: 62, color: 'cyan' },
    { name: 'Dry Creek', level: 19, color: 'red' },
  ];
}
