#!/bin/sh
# One-time (refresh deploy): copy the content of the pre-refresh database into a freshly migrated one.
# Only reads OLD. Run as the postgres user where psql reaches both databases:
#   sh copy_old_data.sh <old db> <new db>
# Not copied: star positions (place_stars --reset places every post fresh), admin users (createsuperuser).
set -eu

OLD=${1:?usage: copy_old_data.sh <old db> <new db>}
NEW=${2:?usage: copy_old_data.sh <old db> <new db>}
PSQL='psql -X -q -v ON_ERROR_STOP=1'
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

count() { $PSQL -At -d "$1" -c "SELECT count(*) FROM $2"; }

if [ "$(count "$NEW" blog_blog)" != 0 ]; then
    echo "copy_old_data: $NEW already has posts; drop and recreate it, migrate, then run this again" >&2
    exit 1
fi

# copy <table> <columns> [select]: the select defaults to the same columns from the same table.
copy() {
    table=$1 columns=$2 select=${3:-"SELECT $2 FROM $1"}
    $PSQL -d "$OLD" -c "\\copy ($select ORDER BY 1) TO '$TMP/$table.csv' WITH (FORMAT csv)"
    $PSQL -d "$NEW" -c "\\copy $table ($columns) FROM '$TMP/$table.csv' WITH (FORMAT csv)"
    old=$(count "$OLD" "$table") new=$(count "$NEW" "$table")
    echo "$table: $old -> $new"
    [ "$old" = "$new" ] || { echo "copy_old_data: $table row counts differ" >&2; exit 1; }
}

# Posts start at order 0; place_stars --reset numbers each category 1..n (by slug).
copy blog_blog 'id, category, title, description, slug, content, "order"' \
    'SELECT id, category, title, description, slug, content, 0 FROM blog_blog'
copy about_aboutcontent 'id, title, section_1, section_2, section_3, updated_at'
copy contact_contactform 'id, name, subject, phone, email, message'
copy resume_techcategory 'id, name, "order"'
copy resume_techtag 'id, name, category_id'
copy resume_workexperience 'id, company, title, subtitle, start_date, end_date, links, description, "order"'
copy resume_project 'id, name, url, description, "order"'
copy resume_education 'id, school, degree, gpa, graduation_date, additional_info, "order"'
copy resume_workexperience_tech_tags 'id, workexperience_id, techtag_id'
copy resume_project_tech_tags 'id, project_id, techtag_id'
copy resume_education_tech_tags 'id, education_id, techtag_id'

# Rows came in with their ids, so move each id counter past them (blog ids are text and have none).
for table in about_aboutcontent contact_contactform resume_techcategory resume_techtag resume_workexperience \
    resume_project resume_education resume_workexperience_tech_tags resume_project_tech_tags resume_education_tech_tags; do
    $PSQL -d "$NEW" -c "SELECT setval(pg_get_serial_sequence('$table', 'id'), COALESCE(max(id), 1), max(id) IS NOT NULL) FROM $table" >/dev/null
done

echo 'copy_old_data: done. Next: manage.py place_stars --reset'
