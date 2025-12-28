// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
//import { LocalStorageFields } from "./types";

class DataStorage {
    /*
private data: Record<string, any>;

  public constructor() {
    this.data = this.loadFromBrowserStorage();
    console.log('Initialized DataStorage with data:', this.data);
  }
 
  private saveInBrowserStorage(): void {
    const data = JSON.stringify(this.data);
    console.log('DataStorage saved to browser storage:', this.data);
  }
 
  private loadFromBrowserStorage(): Record<string, any> {
    const data = localStorage.getItem(LocalStorageFields.FORM_DATA);
 
    if (data) {
      return JSON.parse(data);
    }
    return {};
  }
 
  public clearBrowserStorage(): void {
    localStorage.removeItem(LocalStorageFields.FORM_DATA);
    localStorage.removeItem(LocalStorageFields.FORM_DATA_TIMESTAMP);
    localStorage.removeItem(LocalStorageFields.FORM_DATA_STEP);
    localStorage.removeItem(LocalStorageFields.FORM_DATA_VERSION);
    localStorage.removeItem(LocalStorageFields.FORM_DATA_ACTIVE_FORM);
    localStorage.removeItem(LocalStorageFields.FORM_DATA_LAST_ACTIVE);
  }
 
  public setData(key: string, value: any): void {
    this.data[key] = { value };
  }
 
  public getData(key: string): any {
    return this.data[key];
  }
 
  public removeData(key: string) {
    delete this.data[key];
    this.saveInBrowserStorage();
  }
 
  public updateInBrowserStorage(): void {
    this.saveInBrowserStorage();
  }
 
  public getAllData(): Record<string, any> {
    return this.data;
  }
 
  public clearData(): void {
    this.data = {};
    this.saveInBrowserStorage();
  }
    */
}

export default DataStorage;
