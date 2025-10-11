#!/usr/bin/env python3

import json
import math
import pandas as pd

# Read the CSV file
df = pd.read_csv('Dataset/10k_Poplar_Tv_Shows.csv')

# Clean and process the data
def clean_value(val):
    """Convert NaN, inf, and other invalid values to None"""
    if pd.isna(val) or (isinstance(val, float) and math.isnan(val)):
        return None
    if isinstance(val, float) and math.isinf(val):
        return None
    return val

# Process years
df['year'] = pd.to_datetime(df['first_air_date'], errors='coerce').dt.year
df['decade'] = (df['year'] // 10) * 10

# Create rating tiers
df['rating_tier'] = pd.cut(
    df['vote_average'],
    bins=[0, 3, 5, 7, 8, 10],
    labels=['Poor', 'Below Average', 'Average', 'Good', 'Excellent'],
    include_lowest=True
)

# Create popularity tiers
df['popularity_tier'] = pd.qcut(
    df['popularity'],
    q=[0, 0.25, 0.5, 0.75, 1.0],
    labels=['Low', 'Medium', 'High', 'Very High'],
    duplicates='drop'
)

# Convert to records and clean
records = []
for _, row in df.iterrows():
    record = {}
    for col in df.columns:
        val = row[col]

        # Handle special columns
        if col == 'genre_ids':
            # Rename to genres and convert to list of integers
            if pd.notna(val) and val != '[]':
                try:
                    if isinstance(val, str):
                        # Remove brackets and split by comma
                        val_str = val.strip('[]')
                        if val_str:
                            record['genres'] = [int(x.strip()) for x in val_str.split(',')]
                        else:
                            record['genres'] = []
                    else:
                        record['genres'] = val
                except:
                    record['genres'] = []
            else:
                record['genres'] = []
        elif col == 'origin_country':
            # Rename to countries and convert to list
            if pd.notna(val) and val != '[]':
                try:
                    if isinstance(val, str):
                        # Remove brackets and split by comma
                        val = val.strip('[]')
                        if val:
                            # Remove quotes and split
                            record['countries'] = [x.strip().strip("'\"") for x in val.split(',')]
                        else:
                            record['countries'] = []
                    else:
                        record['countries'] = val
                except:
                    record['countries'] = []
            else:
                record['countries'] = []
        elif col in ['genre_ids', 'origin_country']:
            # Skip these as they're renamed above
            pass
        elif col in ['rating_tier', 'popularity_tier']:
            # Convert category to string
            record[col] = str(val) if pd.notna(val) else None
        else:
            # Clean all other values
            record[col] = clean_value(val)

    records.append(record)

# Write to JSON
with open('tv-shows-dashboard/public/data.json', 'w') as f:
    json.dump(records, f, indent=2, ensure_ascii=False)

print(f"Successfully processed {len(records)} TV shows")
print("Fixed NaN values and wrote clean JSON to tv-shows-dashboard/public/data.json")