import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms'; // Import FormsModule for template-driven forms

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { WorkComponent } from './work/work.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TableComponent } from './table/table.component';
import { NzTableModule } from 'ng-zorro-antd/table';
import { HttpClientModule } from '@angular/common/http';
import { Project1Component } from './project1/project1.component';
import { THdatePipe } from './pipe/thdate.pipe';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { TestComponent } from './test/test.component';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { PlusOutline } from '@ant-design/icons-angular/icons';

import { NzI18nService } from 'ng-zorro-antd/i18n';
import { BsLocaleService } from 'ngx-bootstrap/datepicker'; 
import { th_TH } from 'ng-zorro-antd/i18n';
import { defineLocale } from 'ngx-bootstrap/chronos';
import { thBeLocale } from 'ngx-bootstrap/locale';
import { Work1Component } from './work1/work1.component';
import { NgxEchartsModule } from 'ngx-echarts';
import { Work2Component } from './work2/work2.component';
import { Work3Component } from './work3/work3.component';


defineLocale('th-be', thBeLocale);
@NgModule({
  declarations: [
    AppComponent,
    WorkComponent,
    TableComponent,
    Project1Component,
    THdatePipe,
    TestComponent,
    Work1Component,
    Work2Component,
    Work3Component
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    BrowserAnimationsModule,
    BsDatepickerModule.forRoot(),
    ModalModule,
    NzTableModule,
    HttpClientModule, // Import HttpClientModule for HTTP requests
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
    NzIconModule,
    NgxEchartsModule.forRoot({
      echarts: () => import('echarts')
    })
  ],
  
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { 
  constructor(
    private i18n: NzI18nService,
    private bsLocaleService: BsLocaleService) {
    this.i18n.setLocale(th_TH);
    this.bsLocaleService.use('th-be');
  }

  }

