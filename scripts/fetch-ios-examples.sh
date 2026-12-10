#!/usr/bin/env bash

export $(grep -v '^#' .env | xargs)
version=$NEXT_PUBLIC_YORKIE_IOS_VERSION

# Clean up temp directory if it exists
if [ -d "temp" ]; then
    echo "Cleaning up existing temp directory..."
    rm -rf temp
fi

git clone https://github.com/yorkie-team/yorkie-ios-sdk.git temp
cd temp
git fetch origin refs/tags/$version
git checkout "tags/$version" || exit 1
echo "Checked out to tag $version."
cd ..

for f in temp/Examples/* ; do
    if [ -d "$f" ]; then
        # Match the page asset names: RichTextEditor -> ios-rich-text-editor.
        exampleName="ios-$(basename "$f" | sed -E 's/([a-z0-9])([A-Z])/\1-\2/g' | tr '[:upper:]' '[:lower:]')"
        find "$f" -name thumbnail* -print0 | while read -d $'\0' thumbnailFile
        do
            outputThumbnailPath="public/assets/images/examples/"
            thumbnailFileExtension="${thumbnailFile##*.}"
            thumbnailFileName="$outputThumbnailPath$exampleName.$thumbnailFileExtension"
            mkdir -p "$outputThumbnailPath"
            cp -R "$thumbnailFile" "$thumbnailFileName"
            echo "[COPY Thumbnail] $thumbnailFileName"
        done

        find "$f" -name demo* -print0 | while read -d $'\0' demoFile
        do
            outputDemoPath="public/assets/videos/examples/"
            demoFileExtension="${demoFile##*.}"
            demoFileName="$outputDemoPath$exampleName.$demoFileExtension"
            mkdir -p "$outputDemoPath"
            cp -R "$demoFile" "$demoFileName"
            echo "[COPY Demo] $demoFileName"
        done
    fi
done

node --no-warnings=ExperimentalWarning --loader ts-node/esm scripts/fetch-ios-examples.mts
