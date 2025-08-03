import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportService {
  constructor(private http: HttpClient) {}

  getPdfReport(): Observable<string> {
    // Pass {} as body, and responseType as options
    return this.http.post('http://localhost:8778/ton-controller/get-report', {}, { responseType: 'text' });
  }
}
