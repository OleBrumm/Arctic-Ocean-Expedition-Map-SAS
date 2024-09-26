import csv
import os
import sqlite3

SAScon = sqlite3.connect(":memory:")


def create_tables(con):
    cur = con.cursor()
    cur.execute("""
        CREATE TABLE all_stations (
            vessel TEXT,
            start_date DATE ,
            station_nr INT(10),
            lat DECIMAL(2,13),
            lon DECIMAL(3,13),
            PRIMARY KEY(vessel,start_date,station_nr)
        );
        """)
    cur.execute("""
        CREATE TABLE contact_persons (
            contact_name TEXT PRIMARY KEY,
            contact_email TEXT,
            contact_affiliation TEXT,
            contact_country TEXT
        );
        """)
    cur.execute("""
        CREATE TABLE cruises (
            vessel TEXT,
            start_date DATE,
            end_date DATE,
            PRIMARY KEY(vessel,start_date) 
        );
    """)
    cur.execute("""
        CREATE TABLE cruise_contacts (
            vessel TEXT,
            start_date DATE,
            contact_name TEXT        
        );
    """)
    cur.execute("""
        CREATE TABLE vessels (
            vessel_id TEXT PRIMARY KEY,
            vessel_name TEXT,
            IMO_number INT(8)
        );
    """)

def insert_location(con,vessel, start_date, station_nr, lat, lon):
    cur = con.cursor()
    cur.execute("""
        INSERT INTO all_stations (
            vessel, 
            start_date,
            station_nr,
            lat,
            lon
        ) VALUES (?, ?, ?, ?, ?);
    """, [vessel, start_date, station_nr, lat, lon])
    
def insert_contact_persons(con,contact_name, contact_email, contact_affiliation, contact_country):
    cur = con.cursor()
    cur.execute("""
        INSERT INTO contact_persons (
            contact_name,
            contact_email,
            contact_affiliation,
            contact_country
        ) VALUES (?, ?, ?, ?);
    """, [contact_name, contact_email, contact_affiliation, contact_country])

def insert_cruises(con,vessel, start_date, end_date):
    cur = con.cursor()
    cur.execute("""
        INSERT INTO cruises (
            vessel,
            start_date,
            end_date
        ) VALUES (?, ?, ?);
    """, [vessel, start_date, end_date])

def insert_cruise_contacts(con,vessel, start_date, contact_name):
    cur = con.cursor()
    cur.execute("""
        INSERT INTO cruise_contacts (
            vessel,
            start_date,
            contact_name
        ) VALUES (?, ?, ?);
    """, [vessel, start_date, contact_name])    

def insert_vessels(con,vessel_id, vessel_name, IMO_number):
    cur = con.cursor()
    cur.execute("""
        INSERT INTO vessels (
            vessel_id,
            vessel_name,
            IMO_number
        ) VALUES (?, ?, ?);
    """, [vessel_id, vessel_name, IMO_number])

def load_all_stations(con,rel_path): # Load positional data of each cruise ...
         # ... from rel_path/cruise_stations/*.csv into the table all_stations
    files = os.listdir(os.path.join(rel_path,'cruise_stations'))
    for file in files:
        with open(os.path.join(rel_path,'cruise_stations',file)) as csvfile:
            next(csvfile, None) # Skip over the (compulsory) header line
# analyse filename to get key (vessel,start_date)
            filenamesplit = file.removesuffix(".csv").split("_")
            vessel = filenamesplit[0]
            start_date = filenamesplit[1]
            rows = csv.reader(csvfile, delimiter=",")
# Include station_counter to add row numbers for temporal order:
            station_counter = 1
            for row in rows:
                insert_location(con,vessel,start_date, station_counter, row[0], row[1]) 
                station_counter = station_counter + 1 # increment station_counter 

def load_contact_persons(con,rel_path): #load info about contact persons from rel_path
    with open(os.path.join(rel_path,'contact_persons.csv')) as csvFile: 
        next(csvFile, None) # Skip over the header line that must always be there
        rows = csv.reader(csvFile, delimiter=",")
        for row in rows:
            insert_contact_persons(con,row[0], row[1], row[2], row[3])

def load_cruises(con,rel_path): #load info about cruises from rel_path
    with open(os.path.join(rel_path, 'cruises.csv')) as csvFile: 
        next(csvFile, None) # Skip over the header line that must always be there
        rows = csv.reader(csvFile, delimiter=",")
        for row in rows:
            insert_cruises(con,row[0], row[1], row[2])

def load_cruise_contacts(con,rel_path): #load info about contact persons from rel_path
    with open(os.path.join(rel_path,'cruise_contacts.csv')) as csvFile: 
        next(csvFile, None) # Skip over the header line that must always be there
        rows = csv.reader(csvFile, delimiter=",")
        for row in rows:
            insert_cruise_contacts(con,row[0], row[1], row[2])
    
def load_vessels(con,rel_path): #load info about vessels from rel_path
    with open(os.path.join(rel_path,'vessels.csv')) as csvFile: 
        next(csvFile, None) # Skip over the header line
        rows = csv.reader(csvFile, delimiter=",")
        for row in rows:
            insert_vessels(con,row[0], row[1], row[2])
           
def load_tables(con,rel_path):  # relative paths from call dir to csv_files
    load_all_stations(con,rel_path) 
    load_contact_persons(con,rel_path)
    load_cruises(con,rel_path)
    load_cruise_contacts(con,rel_path)
    load_vessels(con,rel_path)


