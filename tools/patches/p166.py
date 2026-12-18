"""v166 CLOUD SAVE (cloudsave.js): the world saved to the Ultradeepfield Supabase project under a private cloud code
(functions eo_cloud_put / eo_cloud_get / eo_cloud_info, table eo_cloud with row-level security and no policies), backed up
every 15 minutes while linked, and loadable on any other device. The first step toward a shared online world."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(166)
inject("cloudsave.js", "v166 Cloud Save")
save()
