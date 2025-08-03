import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';

declare var bootstrap: any; // Bootstrap 5

@Component({
  selector: 'app-test',
  templateUrl: './test.component.html',
  styleUrls: ['./test.component.scss']
})
export class TestComponent implements OnInit {

  @ViewChild('testModal', { static: false }) modalRef!: ElementRef;
  modalInstance: any;

  constructor() {}

  ngOnInit(): void {}

  openModal(): void {
    const modalElement = document.getElementById('testModal');
    if (modalElement) {
      this.modalInstance = new bootstrap.Modal(modalElement);
      this.modalInstance.show();
    }
  }
  closeModal(): void {
  if (this.modalInstance) {
    this.modalInstance.hide();
  }
}
}
